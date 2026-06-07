import { Tabs } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons";

interface TabIconProps {
  focused: boolean;
  icon: string;
  label: string;
}

function TabIcon({ focused, icon, label }: TabIconProps) {
  return (
    <View style={styles.tabIcon}>
      <Ionicons
        name={icon as any}
        size={22}
        color={focused ? "#7B6EFF" : "#6B5F8A"}
        style={{ opacity: focused ? 1 : 0.6 }}
      />
      <Text
        style={[
          styles.tabLabel,
          { color: focused ? "#7B6EFF" : "#6B5F8A",
            fontFamily: focused ? "Inter_600SemiBold" : "Inter_400Regular" }
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

// Special glowing center button for IA Biblia
function AiTabIcon({ focused }: { focused: boolean }) {
  return (
    <View style={styles.aiTabWrapper}>
      <LinearGradient
        colors={focused ? ["#7B6EFF", "#5B42FF"] : ["#2B16B8", "#1C0D8A"]}
        style={styles.aiTabBtn}
      >
        <Ionicons name="sparkles" size={22} color="#fff" />
      </LinearGradient>
      <Text style={[styles.tabLabel, { color: focused ? "#7B6EFF" : "#6B5F8A",
        fontFamily: focused ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
        IA
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          height: 70,
        },
        tabBarBackground: () => (
          <BlurView
            intensity={80}
            tint="dark"
            style={{
              flex: 1,
              backgroundColor: "rgba(15,10,30,0.85)",
              borderTopWidth: 1,
              borderTopColor: Colors.surface.border,
            }}
          />
        ),
        tabBarActiveTintColor: Colors.brand[400],
        tabBarInactiveTintColor: Colors.text.muted,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={focused ? "home" : "home-outline"} label="Inicio" />
          ),
        }}
      />
      <Tabs.Screen
        name="books"
        options={{
          title: "Libros",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={focused ? "book" : "book-outline"} label="Libros" />
          ),
        }}
      />
      <Tabs.Screen
        name="ai-chat"
        options={{
          title: "IA Biblia",
          tabBarIcon: ({ focused }) => (
            <AiTabIcon focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favoritos",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={focused ? "bookmark" : "bookmark-outline"} label="Favoritos" />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={focused ? "person" : "person-outline"} label="Perfil" />
          ),
        }}
      />
      {/* Ocultar spiritual del tab bar - se accede desde ai-chat */}
      <Tabs.Screen
        name="spiritual"
        options={{ href: null }}
      />
      {/* Ocultar search del tab bar - se accede desde Inicio */}
      <Tabs.Screen
        name="search"
        options={{ href: null }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 4,
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
  },
  aiTabWrapper: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    marginTop: -8,
  },
  aiTabBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7B6EFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
});
