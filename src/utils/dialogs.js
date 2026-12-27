import { Alert, Platform } from "react-native";

// Simple message (works on the phone and in the web preview)
export function notify(title, message) {
  if (Platform.OS === "web") window.alert(`${title}\n${message || ""}`);
  else Alert.alert(title, message);
}

// Yes / No question: returns true or false
export function confirmDialog(title, message, okText = "OK") {
  return new Promise((resolve) => {
    if (Platform.OS === "web") {
      resolve(window.confirm(`${title}\n${message || ""}`));
      return;
    }
    Alert.alert(
      title,
      message,
      [
        { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
        { text: okText, onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}
