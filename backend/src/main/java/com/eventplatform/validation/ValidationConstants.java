package com.eventplatform.validation;

import java.util.regex.Pattern;

public final class ValidationConstants {

    private ValidationConstants() {
    }

    public static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
    );

    public static final Pattern PHONE_PATTERN = Pattern.compile(
            "^[+]?[0-9\\s()-]{7,20}$"
    );

    public static final Pattern HEX_COLOR_PATTERN = Pattern.compile(
            "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"
    );
}
