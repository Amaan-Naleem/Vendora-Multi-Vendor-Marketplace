/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.User;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.Date;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import model.Mail;
import model.Util;
import org.hibernate.Session;
import org.hibernate.SessionFactory;

/**
 *
 * @author Amaan
 */
@WebServlet(name = "signUpServlet", urlPatterns = {"/signUpServlet"})
public class signUpServlet extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject user = gson.fromJson(request.getReader(), JsonObject.class);

        String firstName = user.get("FirstName").getAsString();
        String LastName = user.get("LastName").getAsString();
        final String Email = user.get("Email").getAsString();
        String Phone = user.get("Phone").getAsString();
        String Password = user.get("Password").getAsString();
        String ConfirmPassword = user.get("ConfirmPassword").getAsString();

        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        if (firstName.isEmpty()) {
            responseObject.addProperty("message", "Please enter your first name.");
        } else if (LastName.isEmpty()) {
            responseObject.addProperty("message", "Please enter your last name.");
        } else if (Email.isEmpty()) {
            responseObject.addProperty("message", "Please enter your email address.");
        } else if (!Util.isEmailValid(Email)) {
            responseObject.addProperty("message", "That email address doesn't look right.");
        } else if (!Phone.matches("^(\\+94|0)7\\d{8}$")) {
            responseObject.addProperty("message", "Please enter a valid mobile number, like 0771234567.");
        } else if (Password.length() < 8) {
            responseObject.addProperty("message", "Your password needs at least 8 characters.");
        } else if (!Password.equals(ConfirmPassword)) {
            responseObject.addProperty("message", "The two passwords don't match.");
        } else {
            SessionFactory sf = HibernateUtil.getSessionFactory();
            Session s = sf.openSession();

            User u = new User();
            u.setFirstName(firstName);
            u.setLastName(LastName);
            u.setEmail(Email);
            u.setAvatar(Email);
            u.setPhone(Phone);
            u.setPassword(Password);
            u.setCreatedAt(new Date());
            u.setDob(new Date());
            u.setStatus("Active");

            final String verificationCOde = Util.generateCode();
            u.setVerification(verificationCOde);

            s.save(u);
            s.beginTransaction().commit();

            model.VerificationMail.sendAsync(Email, firstName, verificationCOde);

            HttpSession ses = request.getSession();
            ses.setAttribute("email", Email);

            responseObject.addProperty("status", true);
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(responseObject));

    }

}
