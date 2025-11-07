import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

// Create notification for a user
export async function createNotification(userId, message, type = "general") {
  try {
    await addDoc(collection(db, "notifications"), {
      userId,
      message,
      type, // session, message, join, badge, general
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.error("Error creating notification:", err);
  }
}

// Notify all group members
export async function notifyGroupMembers(groupId, members, message, type, excludeUserId = null) {
  try {
    const promises = members
      .filter((uid) => uid !== excludeUserId)
      .map((uid) => createNotification(uid, message, type));
    await Promise.all(promises);
  } catch (err) {
    console.error("Error notifying group members:", err);
  }
}

// Notify about upcoming session (call this from your calendar component)
export async function notifyUpcomingSession(userId, sessionTitle, minutesBefore = 10) {
  await createNotification(
    userId,
    `📅 Your session "${sessionTitle}" starts in ${minutesBefore} minutes!`,
    "session"
  );
}