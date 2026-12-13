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

            // Proportional card sizing for any phone camera resolution
            val margin = (w * 0.035f).coerceAtLeast(24f)
            val cardPadding = (w * 0.03f).coerceAtLeast(20f)
            val titleSize = (w * 0.026f).coerceIn(22f, 54f)
            val bodySize = (w * 0.022f).coerceIn(18f, 44f)
            val lineGap = bodySize * 0.45f

            val cardHeight = cardPadding * 2 + titleSize + (bodySize * 3) + (lineGap * 3)
            val cardTop = (h - margin - cardHeight).coerceAtLeast(margin)
            val rect = RectF(margin, cardTop, w - margin, h - margin)

            val alphaInt = ((opacity.coerceIn(0.3, 1.0)) * 235).toInt()
            val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = if (isDarkOverlay) {
                    Color.argb(alphaInt, 16, 27, 45)
                } else {
                    Color.argb(alphaInt, 255, 255, 255)
                }
            }
            val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = (w * 0.003f).coerceAtLeast(2f)
                color = Color.argb(180, 25, 211, 197) // Electric Teal #19D3C5
            }
            val radius = (w * 0.025f).coerceAtLeast(16f)
            canvas.drawRoundRect(rect, radius, radius, bgPaint)
            canvas.drawRoundRect(rect, radius, radius, borderPaint)

            val accentPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(25, 211, 197)
                textSize = titleSize
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            val primaryPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = if (isDarkOverlay) Color.WHITE else Color.rgb(16, 27, 45)
                textSize = bodySize
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            val secondaryPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = if (isDarkOverlay) Color.rgb(184, 204, 224) else Color.rgb(71, 85, 105)
                textSize = bodySize * 0.92f
                typeface = Typeface.MONOSPACE
            }

            val textX = rect.left + cardPadding
            var curY = rect.top + cardPadding + titleSize
            canvas.drawText(headerText.ifBlank { "GEOSNAP GPS" }, textX, curY, accentPaint)

            curY += bodySize + lineGap
            val maxChars = 64
            val safeAddress = if (addressText.length > maxChars) addressText.take(maxChars - 1) + "…" else addressText
            canvas.drawText(safeAddress, textX, curY, primaryPaint)

            curY += bodySize + lineGap
            canvas.drawText(coordsText, textX, curY, secondaryPaint)

            curY += bodySize + lineGap
            canvas.drawText(metaText, textX, curY, secondaryPaint)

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
