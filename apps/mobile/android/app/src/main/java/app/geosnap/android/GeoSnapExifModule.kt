package app.geosnap.android

import androidx.exifinterface.media.ExifInterface
import com.facebook.react.bridge.*
import java.io.File

class GeoSnapExifModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "GeoSnapExif"

    @ReactMethod
    fun writeGpsMetadata(
        filePath: String,
        latitude: Double,
        longitude: Double,
        altitudeMeters: Double?,
        bearingDegrees: Double?,
        isoTimestamp: String,
        promise: Promise
    ) {
        try {
            val file = File(filePath)
            if (!file.exists()) {
                promise.reject("FILE_NOT_FOUND", "Target image file does not exist")
                return
            }

            val exif = ExifInterface(file.absolutePath)
            exif.setLatLong(latitude, longitude)
            if (altitudeMeters != null) {
                exif.setAltitude(altitudeMeters)
            }
            if (bearingDegrees != null) {
                val normalized = ((bearingDegrees % 360.0) + 360.0) % 360.0
                exif.setAttribute(ExifInterface.TAG_GPS_IMG_DIRECTION, "${(normalized * 100).toInt()}/100")
                exif.setAttribute(ExifInterface.TAG_GPS_IMG_DIRECTION_REF, "T")
            }
            exif.setAttribute(ExifInterface.TAG_DATETIME_ORIGINAL, isoTimestamp)
            exif.saveAttributes()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("EXIF_WRITE_ERROR", e.message, e)
        }
    }
}
