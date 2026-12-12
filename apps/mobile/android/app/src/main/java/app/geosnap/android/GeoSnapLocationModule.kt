package app.geosnap.android

import android.annotation.SuppressLint
import android.location.Location
import android.os.Build
import android.os.Looper
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.google.android.gms.location.*

class GeoSnapLocationModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val fusedClient: FusedLocationProviderClient by lazy {
        LocationServices.getFusedLocationProviderClient(reactContext)
    }

    private var locationCallback: LocationCallback? = null

    override fun getName(): String = "GeoSnapLocation"

    @SuppressLint("MissingPermission")
    @ReactMethod
    fun startUpdates(intervalMs: Int, promise: Promise) {
        try {
            // Prevent duplicate location listeners
            locationCallback?.let {
                fusedClient.removeLocationUpdates(it)
                locationCallback = null
            }

            val request = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, intervalMs.toLong())
                .setMinUpdateIntervalMillis((intervalMs / 2).toLong())
                .build()

            locationCallback = object : LocationCallback() {
                override fun onLocationResult(result: LocationResult) {
                    val loc = result.lastLocation ?: return
                    emitLocation(loc)
                }
            }

            fusedClient.requestLocationUpdates(
                request,
                locationCallback!!,
                Looper.getMainLooper()
            )
            promise.resolve(true)
        } catch (e: SecurityException) {
            promise.reject("PERMISSION_DENIED", "Location permission not granted", e)
        } catch (e: Exception) {
            promise.reject("LOCATION_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun stopUpdates(promise: Promise) {
        locationCallback?.let {
            fusedClient.removeLocationUpdates(it)
            locationCallback = null
        }
        promise.resolve(true)
    }

    private fun isMockLocation(loc: Location): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            loc.isMock
        } else {
            @Suppress("DEPRECATION")
            loc.isFromMockProvider
        }
    }

    private fun emitLocation(loc: Location) {
        val map = Arguments.createMap().apply {
            putDouble("latitude", loc.latitude)
            putDouble("longitude", loc.longitude)
            if (loc.hasAltitude()) putDouble("altitudeMeters", loc.altitude) else putNull("altitudeMeters")
            if (loc.hasAccuracy()) putDouble("accuracyMeters", loc.accuracy.toDouble()) else putNull("accuracyMeters")
            if (loc.hasBearing()) putDouble("compassBearing", loc.bearing.toDouble()) else putNull("compassBearing")
            if (loc.hasSpeed()) putDouble("speedMetersPerSec", loc.speed.toDouble()) else putNull("speedMetersPerSec")
            putDouble("timestampMs", loc.time.toDouble())
            putString("provider", loc.provider ?: "fused")
            putBoolean("isMockProvider", isMockLocation(loc))
        }
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("GeoSnapLocationUpdate", map)
    }
}
