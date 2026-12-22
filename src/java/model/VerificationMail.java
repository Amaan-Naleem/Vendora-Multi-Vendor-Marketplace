package model;

/** Builds and sends the Vendora account verification email. */
public final class VerificationMail {

    private VerificationMail() {
    }

    /** Sends the email in the background so sign up stays fast. */
    public static void sendAsync(final String email, final String firstName, final String code) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    Mail.sendMail(email, code + " is your Vendora verification code", buildHtml(firstName, code));
                } catch (RuntimeException e) {
                    System.err.println("Could not send verification email: " + e.getMessage());
                }
            }
        }).start();
    }

    static String buildHtml(String firstName, String code) {
        String font = "font-family:Space Grotesk,Inter,Segoe UI,Helvetica,Arial,sans-serif;";
        String name = (firstName == null || firstName.trim().isEmpty()) ? "there" : escape(firstName.trim());

        return "<!DOCTYPE html>"
                + "<html lang='en'><head><meta charset='UTF-8'>"
                + "<meta name='viewport' content='width=device-width,initial-scale=1'>"
                + "<title>Verify your Vendora account</title>"
                // Phone layout
                + "<style>"
                + "@media only screen and (max-width:480px){"
                + ".v-pad{padding-left:24px!important;padding-right:24px!important}"
                + ".v-code{font-size:36px!important;letter-spacing:7px!important;padding-left:7px!important}"
                + ".v-title{font-size:28px!important}"
                + "}"
                + "</style>"
                // Animations: kept in their own block, so apps that don't support them just show the still design
                + "<style>"
                + "@keyframes vShift{0%{background-position:0% 50%}100%{background-position:200% 50%}}"
                + "@keyframes vRise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}"
                + "@keyframes vFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}"
                + "@keyframes vGlow{0%,100%{box-shadow:0 0 0 0 rgba(124,92,255,.30)}50%{box-shadow:0 0 0 10px rgba(124,92,255,0)}}"
                + ".v-shift{background-size:200% 100%!important;animation:vShift 5s linear infinite}"
                + ".v-rise{animation:vRise .8s ease-out both}"
                + ".v-rise2{animation:vRise .8s ease-out .15s both}"
                + ".v-float{animation:vFloat 4s ease-in-out infinite}"
                + ".v-glow{animation:vGlow 2.4s ease-out infinite}"
                + "@media (prefers-reduced-motion:reduce){.v-shift,.v-rise,.v-rise2,.v-float,.v-glow{animation:none!important}}"
                + "</style></head>"

                + "<body style='margin:0;padding:0;background-color:#F0EFFA;'>"
                // Inbox preview text
                + "<div style='display:none;max-height:0;overflow:hidden;opacity:0;'>Enter this code to activate your Vendora account. It is valid for 15 minutes.</div>"

                + "<table role='presentation' width='100%' cellpadding='0' cellspacing='0' border='0' style='background-color:#F0EFFA;'>"
                + "<tr><td align='center' style='padding:36px 14px;'>"
                + "<table role='presentation' width='100%' cellpadding='0' cellspacing='0' border='0' style='max-width:560px;background-color:#FFFFFF;border-radius:28px;overflow:hidden;'>"

                // Moving gradient line
                + "<tr><td class='v-shift' style='height:6px;font-size:0;line-height:0;background-color:#7C5CFF;background-image:linear-gradient(90deg,#7C5CFF,#22D3EE,#FF5C8A,#7C5CFF);'>&nbsp;</td></tr>"

                // Dark header
                + "<tr><td class='v-pad' align='center' style='padding:40px 44px 44px;background-color:#0B0820;background-image:radial-gradient(circle at 85% 0%,#3F2C9E 0%,rgba(63,44,158,0) 55%),radial-gradient(circle at 0% 100%,#0E4A63 0%,rgba(14,74,99,0) 50%);'>"
                + "<table role='presentation' cellpadding='0' cellspacing='0' border='0'><tr>"
                + "<td class='v-float' width='46' height='46' align='center' valign='middle' style='width:46px;height:46px;border-radius:14px;background-color:#7C5CFF;background-image:linear-gradient(120deg,#7C5CFF,#22D3EE);" + font + "font-size:22px;font-weight:700;color:#FFFFFF;'>V</td>"
                + "<td style='padding-left:12px;" + font + "font-size:24px;font-weight:700;letter-spacing:-.5px;color:#FFFFFF;'>Vendora</td>"
                + "</tr></table>"
                + "<h1 class='v-rise v-title' style='margin:32px 0 0;" + font + "font-size:34px;line-height:1.15;font-weight:700;letter-spacing:-1px;color:#FFFFFF;'>Verify your email</h1>"
                + "<p class='v-rise2' style='margin:12px 0 0;" + font + "font-size:15px;line-height:1.6;color:#B9B4DC;'>One quick step and your account is ready.</p>"
                + "</td></tr>"

                // Message and code
                + "<tr><td class='v-pad' style='padding:38px 44px 8px;" + font + "'>"
                + "<p style='margin:0 0 10px;font-size:18px;font-weight:700;color:#0B0A1A;'>Hi " + name + ",</p>"
                + "<p style='margin:0 0 26px;font-size:15px;line-height:1.7;color:#5F5E75;'>Thanks for joining Vendora. Enter this code on the verification page to activate your account.</p>"
                + "<table role='presentation' width='100%' cellpadding='0' cellspacing='0' border='0'>"
                + "<tr><td class='v-glow' align='center' style='padding:26px 12px;border:2px solid #CFC5FF;border-radius:20px;background-color:#F5F2FF;'>"
                + "<div style='" + font + "font-size:12px;font-weight:700;letter-spacing:2px;color:#5B3FE0;'>YOUR CODE</div>"
                + "<div class='v-code' style='padding:12px 0 10px 12px;" + font + "font-size:46px;line-height:1.1;font-weight:700;letter-spacing:12px;color:#0B0A1A;white-space:nowrap;'>" + escape(code) + "</div>"
                + "<div style='" + font + "font-size:13px;color:#5F5E75;'>Valid for 15 minutes</div>"
                + "</td></tr></table>"
                + "</td></tr>"

                // Safety note
                + "<tr><td class='v-pad' style='padding:24px 44px 38px;" + font + "font-size:13.5px;line-height:1.7;color:#5F5E75;'>"
                + "<strong style='color:#0B0A1A;'>Keep this code private.</strong> Vendora will never ask you for it. If you didn&#39;t create an account, you can ignore this email."
                + "</td></tr>"

                // Footer
                + "<tr><td class='v-pad' align='center' style='padding:24px 44px;background-color:#0B0820;" + font + "font-size:12.5px;line-height:1.7;color:#9A95C4;'>"
                + "<strong style='color:#FFFFFF;'>Vendora</strong><br>One cart for every independent store.<br>&copy; 2026 Vendora. All rights reserved."
                + "</td></tr>"

                + "</table></td></tr></table></body></html>";
    }

    /** Stops typed names from breaking or injecting HTML into the email. */
    private static String escape(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;");
    }
}
