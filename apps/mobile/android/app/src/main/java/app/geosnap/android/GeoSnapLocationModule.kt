package app.geosnap.android

import android.annotation.SuppressLint
import android.content.Context
import android.location.Address
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import android.os.Build
import android.os.Looper
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.google.android.gms.location.*
import com.google.android.gms.tasks.CancellationTokenSource
import java.util.Locale

class GeoSnapLocationModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val fusedClient: FusedLocationProviderClient by lazy {
        LocationServices.getFusedLocationProviderClient(reactContext)
    }

    private var locationCallback: LocationCallback? = null

    override fun getName(): String = "GeoSnapLocation"

    @ReactMethod
    fun isLocationServicesEnabled(promise: Promise) {
        try {
            val lm = reactContext.getSystemService(Context.LOCATION_SERVICE) as LocationManager
            val enabled = lm.isProviderEnabled(LocationManager.GPS_PROVIDER) ||
                lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
            promise.resolve(enabled)
        } catch (e: Exception) {
            promise.resolve(false)
        }
    }

    @SuppressLint("MissingPermission")
    @ReactMethod
    fun startUpdates(intervalMs: Int, promise: Promise) {
        try {
            locationCallback?.let {
                fusedClient.removeLocationUpdates(it)
                locationCallback = null
            }

            val request = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, intervalMs.toLong())
                .setMinUpdateIntervalMillis((intervalMs / 2).toLong())
                .setWaitForAccurateLocation(false)
                .build()

            locationCallback = object : LocationCallback() {
                override fun onLocationResult(result: LocationResult) {
                    val loc = result.lastLocation ?: return
                    emitLocation(loc)
                }
            }

            fusedClient.lastLocation.addOnSuccessListener { cached ->
                if (cached != null) {
                    emitLocation(cached)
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

    @SuppressLint("MissingPermission")
    @ReactMethod
    fun requestCurrentLocation(promise: Promise) {
        try {
            val cts = CancellationTokenSource()
            fusedClient.getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, cts.token)
                .addOnSuccessListener { loc ->
                    if (loc != null) {
                        emitLocation(loc)
                        promise.resolve(toWritableMap(loc))
                    } else {
                        // Indoors fallback: try balanced Wi-Fi/cell positioning, then lastLocation
                        val ctsBalanced = CancellationTokenSource()
                        fusedClient.getCurrentLocation(Priority.PRIORITY_BALANCED_POWER_ACCURACY, ctsBalanced.token)
                            .addOnSuccessListener { balancedLoc ->
                                if (balancedLoc != null) {
                                    emitLocation(balancedLoc)
                                    promise.resolve(toWritableMap(balancedLoc))
                                } else {
                                    fusedClient.lastLocation
                                        .addOnSuccessListener { cached ->
                                            if (cached != null) {
                                                emitLocation(cached)
                                                promise.resolve(toWritableMap(cached))
                                            } else {
                                                promise.resolve(null)
                                            }
                                        }
                                        .addOnFailureListener { promise.resolve(null) }
                                }
                            }
                            .addOnFailureListener { promise.resolve(null) }
                    }
                }
                .addOnFailureListener { e ->
                    promise.reject("LOCATION_TIMEOUT", e.message, e)
                }
        } catch (e: SecurityException) {
            promise.reject("PERMISSION_DENIED", "Location permission not granted", e)
        } catch (e: Exception) {
            promise.reject("LOCATION_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun reverseGeocode(latitude: Double, longitude: Double, promise: Promise) {
        if (!Geocoder.isPresent()) {
            promise.resolve(null)
            return
        }
        val geocoder = Geocoder(reactContext, Locale.getDefault())
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                geocoder.getFromLocation(latitude, longitude, 1) { addresses ->
                    promise.resolve(addresses.firstOrNull()?.let { addressToMap(it) })
                }
            } else {
                @Suppress("DEPRECATION")
                val list = geocoder.getFromLocation(latitude, longitude, 1)
                promise.resolve(list?.firstOrNull()?.let { addressToMap(it) })
            }
        } catch (e: Exception) {
            // Offline or geocoding service unavailable: return null cleanly
            promise.resolve(null)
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

    private fun addressToMap(addr: Address): WritableMap {
        val line0 = if (addr.maxAddressLineIndex >= 0) addr.getAddressLine(0) else null
        val street = listOfNotNull(addr.featureName, addr.thoroughfare)
            .distinct()
            .joinToString(" ")
            .ifBlank { null }
        val locality = addr.subLocality
        val city = addr.locality
        val district = addr.subAdminArea
        val state = addr.adminArea
        val postalCode = addr.postalCode
        val country = addr.countryName
        val formatted = line0 ?: listOfNotNull(street, locality, city, district, state, postalCode, country)
            .distinct()
            .joinToString(", ")

        return Arguments.createMap().apply {
            putString("formattedAddress", formatted)
            putString("street", street)
            putString("locality", locality)
            putString("city", city)
            putString("district", district)
            putString("state", state)
            putString("postalCode", postalCode)
            putString("country", country)
        }
    }

    private fun isMockLocation(loc: Location): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            loc.isMock
        } else {
            @Suppress("DEPRECATION")
            loc.isFromMockProvider
        }
    }

    private fun toWritableMap(loc: Location): WritableMap {
        return Arguments.createMap().apply {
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
    }

    private fun emitLocation(loc: Location) {
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("GeoSnapLocationUpdate", toWritableMap(loc))
    }
}
