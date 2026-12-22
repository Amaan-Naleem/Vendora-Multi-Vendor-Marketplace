package hibernate;

import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

public class HibernateUtil {

    private static final SessionFactory sessionFactory;

    static {
        try {
            Configuration configuration = new Configuration().configure("hibernate.cfg.xml");
            override(configuration, "hibernate.connection.url", "BYTEMART_DB_URL");
            override(configuration, "hibernate.connection.username", "BYTEMART_DB_USER");
            override(configuration, "hibernate.connection.password", "BYTEMART_DB_PASSWORD");
            System.out.println("[Hibernate] DB URL = " + configuration.getProperty("hibernate.connection.url"));
            sessionFactory = configuration.buildSessionFactory();
        } catch (Throwable ex) {
            System.err.println("Initial SessionFactory creation failed. " + ex);
            throw new ExceptionInInitializerError(ex);
        }
    }

    public static SessionFactory getSessionFactory() {
        return sessionFactory;
    }

    public static void shutdown() {
        getSessionFactory().close();
    }

    private static void override(Configuration cfg, String property, String envName) {
        String value = System.getenv(envName);
        if (value != null && !value.isEmpty()) {
            cfg.setProperty(property, value);
        }
    }
}