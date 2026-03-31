package com.cicekurye.app;

import android.content.Intent;
import android.os.Build;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "LocationServicePlugin")
public class LocationServicePlugin extends Plugin {
    
    @PluginMethod
    public void startLocationService(PluginCall call) {
        Intent serviceIntent = new Intent(getContext(), LocationService.class);
        
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getContext().startForegroundService(serviceIntent);
        } else {
            getContext().startService(serviceIntent);
        }
        
        call.resolve();
    }
    
    @PluginMethod
    public void stopLocationService(PluginCall call) {
        Intent serviceIntent = new Intent(getContext(), LocationService.class);
        getContext().stopService(serviceIntent);
        call.resolve();
    }
    
    @PluginMethod
    public void checkPermissions(PluginCall call) {
        boolean hasAll = PermissionManager.hasAllPermissions(getActivity());
        boolean hasBackground = PermissionManager.hasBackgroundLocation(getActivity());
        
        call.resolve(new com.getcapacitor.JSObject()
            .put("hasAllPermissions", hasAll)
            .put("hasBackgroundLocation", hasBackground)
        );
    }
    
    @PluginMethod
    public void requestPermissions(PluginCall call) {
        PermissionManager.requestAllPermissions(getActivity());
        call.resolve();
    }
    
    @PluginMethod
    public void requestBackgroundLocation(PluginCall call) {
        PermissionManager.requestBackgroundLocation(getActivity());
        call.resolve();
    }
    
    @PluginMethod
    public void requestBatteryOptimization(PluginCall call) {
        PermissionManager.requestBatteryOptimization(getActivity());
        call.resolve();
    }
}
