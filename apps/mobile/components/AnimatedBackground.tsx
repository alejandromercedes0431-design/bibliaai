import React, { useEffect } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  withSequence,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Colors } from "@/constants/Colors";

const { width, height } = Dimensions.get("window");

export function AnimatedBackground() {
  const blob1Y = useSharedValue(-100);
  const blob1X = useSharedValue(-50);
  
  const blob2Y = useSharedValue(height - 200);
  const blob2X = useSharedValue(width - 150);

  useEffect(() => {
    blob1Y.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 15000, easing: Easing.inOut(Easing.ease) }),
        withTiming(-100, { duration: 15000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    blob1X.value = withRepeat(
      withSequence(
        withTiming(50, { duration: 12000, easing: Easing.inOut(Easing.ease) }),
        withTiming(-50, { duration: 12000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    blob2Y.value = withRepeat(
      withSequence(
        withTiming(height - 300, { duration: 18000, easing: Easing.inOut(Easing.ease) }),
        withTiming(height - 200, { duration: 18000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    blob2X.value = withRepeat(
      withSequence(
        withTiming(width - 250, { duration: 16000, easing: Easing.inOut(Easing.ease) }),
        withTiming(width - 150, { duration: 16000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle1 = useAnimatedStyle(() => ({
    transform: [{ translateX: blob1X.value }, { translateY: blob1Y.value }],
  }));

  const animatedStyle2 = useAnimatedStyle(() => ({
    transform: [{ translateX: blob2X.value }, { translateY: blob2Y.value }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} className="bg-[#06040A]">
      {/* Background base mesh */}
      <Animated.View style={[styles.blob, styles.blob1, animatedStyle1]}>
        <LinearGradient
          colors={["#3D24E6", "#5B42FF"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      <Animated.View style={[styles.blob, styles.blob2, animatedStyle2]}>
        <LinearGradient
          colors={["#1C0D8A", "#2B16B8"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      {/* Extreme Blur Layer */}
      <BlurView intensity={120} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(6, 4, 10, 0.4)" }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: "absolute",
    width: 350,
    height: 350,
    borderRadius: 175,
    opacity: 0.4,
  },
  blob1: {
    top: 0,
    left: 0,
  },
  blob2: {
    bottom: 0,
    right: 0,
  },
});
