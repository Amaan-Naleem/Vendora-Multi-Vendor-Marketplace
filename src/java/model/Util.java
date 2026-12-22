//package model;
//
//
//public class Util {
//
//    public static String generateCode() {
//        int r = (int) (Math.random() * 1000000);
//        return String.format("%06d", r);
//    }
//
//    public static boolean isEmailValid(String email) {
//        return email.matches("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");
//    }
//
//    public static boolean ispasswordValid(String password) {
//        return password.matches("^.*(?=.{8,})(?=..*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=]).*$");
//    }
//
//    public static boolean isCodeValid(String Code) {
//        return Code.matches("^\\d{4,6}$");
//    }
//
//    public static boolean isInteger(String value) {
//        return value.matches("^\\d+$");
//
//    }
//
//    public static boolean isPosttalCode(String PostalCode) {
//        return PostalCode.matches("^\\d{4,5}$");
//
//    }
//
//
//    public static boolean isDouble(String text) {
//        return text.matches("^\\d+(\\.\\d{2})?$");
//    }
//
//    
// 
//
//}
package model;

import java.security.SecureRandom;
import java.util.Date;

public class Util {

    /** Verification codes are valid for 15 minutes. */
    public static final long CODE_TTL_MS = 15L * 60L * 1000L;

    private static final SecureRandom RANDOM = new SecureRandom();

    public static String generateCode() {
        return String.format("%06d", RANDOM.nextInt(1000000));
    }

    public static Date newCodeExpiry() {
        return new Date(System.currentTimeMillis() + CODE_TTL_MS);
    }

    public static boolean isEmailValid(String email) {
        return email.matches("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");
    }

    public static boolean ispasswordValid(String password) {
        return password.matches("^.*(?=.{8,})(?=..*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=]).*$");
    }

    public static boolean isCodeValid(String code) {
        return code.matches("^\\d{6}$");
    }

    public static boolean isInteger(String value) {
        return value.matches("^\\d+$");
    }

    public static boolean isPosttalCode(String postalCode) {
        return postalCode.matches("^\\d{4,5}$");
    }

    public static boolean isDouble(String text) {
        return text.matches("^\\d+(\\.\\d{2})?$");
    }
}