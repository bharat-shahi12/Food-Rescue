import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class ResetDb {
    public static void main(String[] args) throws Exception {
        String url = "jdbc:postgresql://ep-lively-grass-ay7ntkhn-pooler.c-5.us-east-2.aws.neon.tech/neondb?sslmode=require&prepareThreshold=0";
        String user = "neondb_owner";
        String pass = "npg_JZkRUr9OW1XB";
        try (Connection conn = DriverManager.getConnection(url, user, pass);
             Statement stmt = conn.createStatement()) {
            stmt.executeUpdate("UPDATE pickup_tasks SET status='ACCEPTED'");
            stmt.executeUpdate("UPDATE food_donations SET status='PICKUP_ASSIGNED'");
            System.out.println("Reset successful");
        }
    }
}
