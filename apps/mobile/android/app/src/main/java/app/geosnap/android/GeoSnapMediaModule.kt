package app.geosnap.android

import android.content.ContentValues
import android.content.Intent
import android.graphics.*
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.FileProvider
import androidx.exifinterface.media.ExifInterface
import com.facebook.react.bridge.*
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

class GeoSnapMediaModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "GeoSnapMedia"

    private fun normalizeFile(pathOrUri: String): File {
        val clean = if (pathOrUri.startsWith("file://")) {
            pathOrUri.removePrefix("file://")
        } else {
            pathOrUri
        }
        return File(clean)
    }

    private fun decodeUprightBitmap(file: File): Bitmap {
        val raw = BitmapFactory.decodeFile(file.absolutePath)
            ?: throw IllegalStateException("Failed to decode captured JPEG")
        val exif = ExifInterface(file.absolutePath)
        val orientation = exif.getAttributeInt(
            ExifInterface.TAG_ORIENTATION,
            ExifInterface.ORIENTATION_NORMAL
        )
        val degrees = when (orientation) {
            ExifInterface.ORIENTATION_ROTATE_90 -> 90f
            ExifInterface.ORIENTATION_ROTATE_180 -> 180f
            ExifInterface.ORIENTATION_ROTATE_270 -> 270f
            else -> 0f
        }
        if (degrees == 0f) {
            return raw.copy(Bitmap.Config.ARGB_8888, true)
        }
        val matrix = Matrix().apply { postRotate(degrees) }
        val rotated = Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, matrix, true)
        raw.recycle()
        return rotated.copy(Bitmap.Config.ARGB_8888, true)
    }

    @ReactMethod
    fun compositeWatermark(
        sourcePath: String,
        outputFilename: String,
        headerText: String,
        addressText: String,
        coordsText: String,
        metaText: String,
        isDarkOverlay: Boolean,
        opacity: Double,
        promise: Promise
    ) {
        try {
            val sourceFile = normalizeFile(sourcePath)
            if (!sourceFile.exists()) {
                promise.reject("FILE_NOT_FOUND", "Captured image file does not exist")
                return
            }

            val photosDir = File(reactContext.filesDir, "geosnap_photos")
            if (!photosDir.exists()) photosDir.mkdirs()

            val targetFile = File(photosDir, outputFilename)
            val tempFile = File(photosDir, "$outputFilename.tmp")

            val bitmap = decodeUprightBitmap(sourceFile)
            val canvas = Canvas(bitmap)
            val w = bitmap.width.toFloat()
            val h = bitmap.height.toFloat()

            // Proportional 2-column reference layout (Left Mini-Map + Right Info Card + Top-Right GeoSnap Badge)
            val margin = (w * 0.028f).coerceAtLeast(18f)
            val gap = (w * 0.018f).coerceAtLeast(12f)
            val cardPadding = (w * 0.025f).coerceAtLeast(16f)
            val headlineSize = (w * 0.032f).coerceIn(24f, 62f)
            val bodySize = (w * 0.021f).coerceIn(17f, 40f)
            val lineGap = bodySize * 0.42f

            // Split metaText into timestampLine and optional noteLine (separated by \n)
            val metaParts = metaText.split("\n")
            val timestampLine = metaParts.getOrNull(0) ?: metaText
            val noteLine = metaParts.getOrNull(1)?.takeIf { it.isNotBlank() }

            // Word-wrap address into up to 2 lines
            val maxAddrChars = 48
            val addrWords = addressText.split(" ")
            val addrLine1 = StringBuilder()
            val addrLine2 = StringBuilder()
            for (word in addrWords) {
                if (addrLine1.length + word.length + 1 <= maxAddrChars && addrLine2.isEmpty()) {
                    if (addrLine1.isNotEmpty()) addrLine1.append(" ")
                    addrLine1.append(word)
                } else if (addrLine2.length + word.length + 1 <= maxAddrChars) {
                    if (addrLine2.isNotEmpty()) addrLine2.append(" ")
                    addrLine2.append(word)
                }
            }
            val addrLinesCount = if (addrLine2.isNotEmpty()) 2 else 1
            val extraNoteLines = if (noteLine != null) 1 else 0

            val contentHeight = cardPadding * 2 +
                headlineSize +
                (bodySize * (addrLinesCount + 2 + extraNoteLines)) +
                (lineGap * (addrLinesCount + 2 + extraNoteLines))

            val mapSize = contentHeight.coerceIn(w * 0.19f, w * 0.28f)
            val cardHeight = maxOf(contentHeight, mapSize)
            val cardTop = (h - margin - cardHeight).coerceAtLeast(margin + bodySize * 2)

            val mapRect = RectF(margin, cardTop, margin + mapSize, cardTop + cardHeight)
            val infoRect = RectF(mapRect.right + gap, cardTop, w - margin, cardTop + cardHeight)

            val alphaInt = ((opacity.coerceIn(0.35, 1.0)) * 225).toInt()
            val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.argb(alphaInt, 22, 26, 30)
            }
            val radius = (w * 0.022f).coerceAtLeast(14f)

            // Draw Top-Right "GeoSnap" brand tab flush above infoRect
            val badgeTextSize = (w * 0.019f).coerceIn(15f, 34f)
            val badgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                textSize = badgeTextSize
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            val brandLabel = "GeoSnap"
            val iconSize = badgeTextSize * 1.15f
            val badgePadX = badgeTextSize * 0.7f
            val badgePadY = badgeTextSize * 0.45f
            val badgeW = badgePadX * 2 + iconSize + badgeTextSize * 0.4f + badgePaint.measureText(brandLabel)
            val badgeH = badgePadY * 2 + badgeTextSize
            val badgeRect = RectF(infoRect.right - badgeW, infoRect.top - badgeH + 2f, infoRect.right, infoRect.top + 2f)
            val badgePath = Path().apply {
                val r = radius * 0.65f
                addRoundRect(badgeRect, floatArrayOf(r, r, r, r, 0f, 0f, 0f, 0f), Path.Direction.CW)
            }
            canvas.drawPath(badgePath, bgPaint)

            // Draw GeoSnap mini pin icon inside badge
            val iconCx = badgeRect.left + badgePadX + iconSize * 0.5f
            val iconCy = badgeRect.centerY()
            val iconBgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(16, 27, 45) }
            canvas.drawRoundRect(
                RectF(iconCx - iconSize * 0.5f, iconCy - iconSize * 0.5f, iconCx + iconSize * 0.5f, iconCy + iconSize * 0.5f),
                iconSize * 0.22f, iconSize * 0.22f, iconBgPaint
            )
            val iconPinPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(25, 211, 197) }
            canvas.drawCircle(iconCx, iconCy - iconSize * 0.06f, iconSize * 0.24f, iconPinPaint)
            canvas.drawText(brandLabel, badgeRect.left + badgePadX + iconSize + badgeTextSize * 0.4f, badgeRect.centerY() + badgeTextSize * 0.34f, badgePaint)

            // Draw Left Mini-Map Tile
            canvas.save()
            val mapClip = Path().apply { addRoundRect(mapRect, radius, radius, Path.Direction.CW) }
            canvas.clipPath(mapClip)
            canvas.drawRect(mapRect, Paint().apply { color = Color.rgb(42, 52, 43) })
            val blockPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(59, 71, 57) }
            val roadPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(104, 115, 106); strokeWidth = mapSize * 0.032f }
            canvas.drawRect(mapRect.left + mapSize * 0.08f, mapRect.top + mapSize * 0.08f, mapRect.left + mapSize * 0.34f, mapRect.top + mapSize * 0.28f, blockPaint)
            canvas.drawRect(mapRect.left + mapSize * 0.42f, mapRect.top + mapSize * 0.10f, mapRect.left + mapSize * 0.88f, mapRect.top + mapSize * 0.32f, blockPaint)
            canvas.drawRect(mapRect.left + mapSize * 0.10f, mapRect.top + mapSize * 0.42f, mapRect.left + mapSize * 0.44f, mapRect.top + mapSize * 0.82f, blockPaint)
            canvas.drawRect(mapRect.left + mapSize * 0.54f, mapRect.top + mapSize * 0.46f, mapRect.left + mapSize * 0.90f, mapRect.top + mapSize * 0.86f, blockPaint)
            canvas.drawLine(mapRect.left, mapRect.top + mapSize * 0.35f, mapRect.right, mapRect.top + mapSize * 0.38f, roadPaint)
            canvas.drawLine(mapRect.left, mapRect.top + mapSize * 0.68f, mapRect.right, mapRect.top + mapSize * 0.66f, roadPaint)
            canvas.drawLine(mapRect.left + mapSize * 0.38f, mapRect.top, mapRect.left + mapSize * 0.40f, mapRect.bottom, roadPaint)
            canvas.drawLine(mapRect.left + mapSize * 0.72f, mapRect.top, mapRect.left + mapSize * 0.70f, mapRect.bottom, roadPaint)
            // Compass cone & red pin in center of mini-map
            val conePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.argb(90, 69, 198, 242) }
            val conePath = Path().apply {
                moveTo(mapRect.centerX(), mapRect.centerY())
                lineTo(mapRect.centerX() - mapSize * 0.12f, mapRect.centerY() - mapSize * 0.26f)
                lineTo(mapRect.centerX() + mapSize * 0.18f, mapRect.centerY() - mapSize * 0.20f)
                close()
            }
            canvas.drawPath(conePath, conePaint)
            val pinOuter = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(239, 68, 68) }
            val pinBorder = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE; style = Paint.Style.STROKE; strokeWidth = mapSize * 0.025f }
            val pinRadius = mapSize * 0.11f
            canvas.drawCircle(mapRect.centerX(), mapRect.centerY() - pinRadius * 0.3f, pinRadius, pinOuter)
            canvas.drawCircle(mapRect.centerX(), mapRect.centerY() - pinRadius * 0.3f, pinRadius, pinBorder)
            canvas.drawCircle(mapRect.centerX(), mapRect.centerY() - pinRadius * 0.3f, pinRadius * 0.36f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(127, 29, 29) })
            canvas.restore()

            // Draw Right Info Card (rounded except top-right where badge meets)
            val infoPath = Path().apply {
                addRoundRect(infoRect, floatArrayOf(radius, radius, 0f, 0f, radius, radius, radius, radius), Path.Direction.CW)
            }
            canvas.drawPath(infoPath, bgPaint)

            val headlinePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                textSize = headlineSize
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            val bodyPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(226, 232, 240)
                textSize = bodySize
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
            }

            val textX = infoRect.left + cardPadding
            var curY = infoRect.top + cardPadding + headlineSize
            val safeHeadline = headerText.ifBlank { "Location Unavailable" }
            canvas.drawText(safeHeadline, textX, curY, headlinePaint)

            curY += bodySize + lineGap
            canvas.drawText(addrLine1.toString(), textX, curY, bodyPaint)
            if (addrLine2.isNotEmpty()) {
                curY += bodySize + lineGap
                canvas.drawText(addrLine2.toString(), textX, curY, bodyPaint)
            }

            curY += bodySize + lineGap
            canvas.drawText(coordsText, textX, curY, bodyPaint)

            curY += bodySize + lineGap
            canvas.drawText(timestampLine, textX, curY, bodyPaint)

            if (noteLine != null) {
                curY += bodySize + lineGap
                canvas.drawText(noteLine, textX, curY, bodyPaint)
            }

            FileOutputStream(tempFile).use { out ->
                bitmap.compress(Bitmap.CompressFormat.JPEG, 95, out)
            }
            val outW = bitmap.width
            val outH = bitmap.height
            bitmap.recycle()

            if (targetFile.exists()) targetFile.delete()
            if (!tempFile.renameTo(targetFile)) {
                tempFile.copyTo(targetFile, overwrite = true)
                tempFile.delete()
            }

            val result = Arguments.createMap().apply {
                putString("path", targetFile.absolutePath)
                putInt("width", outW)
                putInt("height", outH)
                putDouble("fileSizeBytes", targetFile.length().toDouble())
            }
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("WATERMARK_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun saveToDeviceGallery(filePath: String, displayName: String, promise: Promise) {
        try {
            val sourceFile = normalizeFile(filePath)
            if (!sourceFile.exists()) {
                promise.reject("FILE_NOT_FOUND", "Captured image file does not exist")
                return
            }

            val resolver = reactContext.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.Images.Media.DISPLAY_NAME, displayName)
                put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/GeoSnap")
                    put(MediaStore.Images.Media.IS_PENDING, 1)
                }
            }

            val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
            if (uri == null) {
                promise.reject("MEDIASTORE_INSERT_FAILED", "Failed to create MediaStore record")
                return
            }

            resolver.openOutputStream(uri)?.use { out ->
                FileInputStream(sourceFile).use { input ->
                    input.copyTo(out)
                }
            } ?: run {
                promise.reject("MEDIASTORE_STREAM_FAILED", "Unable to open MediaStore output stream")
                return
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val doneValues = ContentValues().apply {
                    put(MediaStore.Images.Media.IS_PENDING, 0)
                }
                resolver.update(uri, doneValues, null, null)
            }

            promise.resolve(uri.toString())
        } catch (e: Exception) {
            promise.reject("SAVE_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun shareImage(pathOrUri: String, title: String, promise: Promise) {
        try {
            val shareUri: Uri = if (pathOrUri.startsWith("content://")) {
                Uri.parse(pathOrUri)
            } else {
                val file = normalizeFile(pathOrUri)
                if (!file.exists()) {
                    promise.reject("FILE_NOT_FOUND", "Image file not found for sharing")
                    return
                }
                FileProvider.getUriForFile(
                    reactContext,
                    "${reactContext.packageName}.fileprovider",
                    file
                )
            }

            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "image/jpeg"
                putExtra(Intent.EXTRA_STREAM, shareUri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }

            val chooser = Intent.createChooser(shareIntent, title).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactContext.startActivity(chooser)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SHARE_ERROR", e.message, e)
        }
    }
}
