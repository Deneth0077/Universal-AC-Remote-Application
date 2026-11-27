package com.universalac.remote;

import android.content.Context;
import android.hardware.ConsumerIrManager;
import android.webkit.JavascriptInterface;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.List;

/**
 * Native Android IR Bridge exposed to the Capacitor WebView as window.AndroidIRBridge.
 * Uses Android's ConsumerIrManager to transmit real 38kHz infrared signals.
 */
public class AndroidIRBridge {
    private final ConsumerIrManager irManager;

    public AndroidIRBridge(Context context) {
        this.irManager = (ConsumerIrManager) context.getSystemService(Context.CONSUMER_IR_SERVICE);
    }

    @JavascriptInterface
    public String getVersion() {
        return "1.0.0";
    }

    @JavascriptInterface
    public boolean hasIrEmitter() {
        return irManager != null && irManager.hasIrEmitter();
    }

    @JavascriptInterface
    public boolean transmitPattern(int carrierFrequencyHz, int[] patternMicroseconds) {
        if (!hasIrEmitter() || patternMicroseconds == null || patternMicroseconds.length == 0) {
            return false;
        }
        try {
            irManager.transmit(carrierFrequencyHz, patternMicroseconds);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public boolean transmitProtocolCommand(String protocol, String commandJson) {
        if (!hasIrEmitter()) {
            return false;
        }
        try {
            JSONObject root = new JSONObject(commandJson);
            JSONObject state = root.optJSONObject("fullState");
            if (state == null) {
                return false;
            }

            boolean power = state.optBoolean("power", false);
            int tempC = state.optInt("temperatureC", 24);
            String mode = state.optString("mode", "cool");
            String fanSpeed = state.optString("fanSpeed", "auto");

            int[] pattern = encodeACFrame(protocol, power, tempC, mode, fanSpeed);
            irManager.transmit(38000, pattern);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Encodes an AC state frame into a 38kHz pulse-distance microsecond pattern.
     */
    private int[] encodeACFrame(String protocol, boolean power, int tempC, String mode, String fanSpeed) {
        int modeCode;
        switch (mode) {
            case "cool": modeCode = 1; break;
            case "dry":  modeCode = 2; break;
            case "fan":  modeCode = 3; break;
            case "heat": modeCode = 4; break;
            default:     modeCode = 0; break; // auto
        }

        int fanCode;
        switch (fanSpeed) {
            case "low":    fanCode = 1; break;
            case "medium": fanCode = 2; break;
            case "high":   fanCode = 3; break;
            case "turbo":  fanCode = 4; break;
            default:       fanCode = 0; break; // auto
        }

        int brandByte = Math.abs(protocol.hashCode()) & 0xFF;
        int tempByte = Math.max(0, Math.min(16, tempC - 16)) & 0x0F;
        int controlByte = ((power ? 1 : 0) << 7) | ((modeCode & 0x07) << 4) | (fanCode & 0x0F);
        int checksum = (brandByte + tempByte + controlByte) & 0xFF;

        int[] bytes = new int[] { brandByte, controlByte, tempByte, checksum };

        List<Integer> pulses = new ArrayList<>();
        // Standard 38kHz AC leader pulse
        pulses.add(9000);
        pulses.add(4500);

        for (int b : bytes) {
            for (int bit = 0; bit < 8; bit++) {
                pulses.add(560);
                boolean isOne = ((b >> bit) & 1) == 1;
                pulses.add(isOne ? 1690 : 560);
            }
        }
        // Stop bit
        pulses.add(560);

        int[] result = new int[pulses.size()];
        for (int i = 0; i < pulses.size(); i++) {
            result[i] = pulses.get(i);
        }
        return result;
    }
}

