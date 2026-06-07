import React, { useRef, useState } from "react";
import {
  View, Text, StyleSheet, Modal, TouchableOpacity,
  ImageBackground, ActivityIndicator, Dimensions, ScrollView,
} from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { Colors } from "@/constants/Colors";
import type { BibleVerse } from "@/types";

const { width } = Dimensions.get("window");

// Unsplash random landscapes (1080x1920 is good for stories)
const BACKGROUNDS = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1080&h=1920&fit=crop", // Playa / Cielos
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1080&h=1920&fit=crop", // Montañas niebla
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1080&h=1920&fit=crop", // Estrellas noche
  "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1080&h=1920&fit=crop", // Paisaje cálido
  "https://images.unsplash.com/photo-1506744626753-1fa28f67c9bf?w=1080&h=1920&fit=crop", // Lago
];

interface Props {
  visible: boolean;
  onClose: () => void;
  verse: BibleVerse | null;
  bookName: string;
}

export function ShareImageModal({ visible, onClose, verse, bookName }: Props) {
  const [bgIndex, setBgIndex] = useState(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const viewRef = useRef<View>(null);

  if (!verse) return null;

  const handleShare = async () => {
    if (!viewRef.current) return;
    try {
      setIsCapturing(true);
      
      // Esperar un poquito por si la imagen de fondo estaba cargando
      await new Promise(res => setTimeout(res, 500));

      const uri = await captureRef(viewRef, {
        format: "png",
        quality: 1,
        result: "tmpfile"
      });

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(uri, {
          dialogTitle: "Compartir Versículo",
        });
      } else {
        alert("Compartir no está disponible en este dispositivo");
      }
    } catch (err) {
      console.error("Error al compartir imagen:", err);
      alert("Hubo un error al generar la imagen.");
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <BlurView intensity={80} tint="dark" style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <Ionicons name="close" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Crear Imagen</Text>
          <View style={{ width: 26 }} />
        </View>

        {/* ── Área principal ────────────────── */}
        <View style={styles.content}>
          
          {/* Card a capturar */}
          <View
            style={styles.cardWrapper}
            ref={viewRef}
            collapsable={false}
          >
            <ImageBackground
              source={{ uri: BACKGROUNDS[bgIndex] }}
              style={styles.cardBg}
              imageStyle={{ borderRadius: 20 }}
            >
              {/* Overlay oscuro para legibilidad */}
              <View style={styles.overlay} />
              
              <View style={styles.cardInner}>
                <Ionicons name="leaf-outline" size={32} color="rgba(255,255,255,0.7)" style={{ marginBottom: 20 }} />
                
                <Text style={styles.verseText}>
                  "{verse.text}"
                </Text>

                <View style={styles.cardFooter}>
                  <Text style={styles.verseRef}>
                    {bookName} {verse.chapter}:{verse.verse}
                  </Text>
                  <Text style={styles.brandTag}>BibliaAI</Text>
                </View>
              </View>
            </ImageBackground>
          </View>

        </View>

        {/* ── Controles Inferiores ──────────── */}
        <View style={styles.footerControls}>
          <Text style={styles.selectorTitle}>Elige un fondo</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgList}>
            {BACKGROUNDS.map((bg, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => setBgIndex(idx)}
                style={[styles.bgThumbWrap, bgIndex === idx && styles.bgThumbActive]}
              >
                <ImageBackground source={{ uri: bg }} style={styles.bgThumb} imageStyle={{ borderRadius: 8 }} />
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            onPress={handleShare}
            disabled={isCapturing}
            style={styles.shareBtn}
          >
            {isCapturing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="share-social" size={20} color="#fff" />
                <Text style={styles.shareBtnText}>Compartir en redes</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "rgba(0,0,0,0.85)" },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    padding: 20, paddingTop: 50,
  },
  iconBtn: { padding: 4 },
  title: { fontFamily: "Inter_600SemiBold", fontSize: 18, color: "#fff" },
  content: { flex: 1, alignItems: "center", justifyContent: "center" },
  
  // Card Size (AspectRatio 9:16 for Stories roughly)
  cardWrapper: {
    width: width * 0.82,
    aspectRatio: 9 / 16,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
    backgroundColor: "#111",
  },
  cardBg: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 20,
  },
  cardInner: {
    flex: 1,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  verseText: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 26,
    color: "#ffffff",
    textAlign: "center",
    lineHeight: 36,
  },
  cardFooter: {
    position: "absolute",
    bottom: 30,
    alignItems: "center",
    width: "100%",
  },
  verseRef: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: "#fff",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  brandTag: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    marginTop: 8,
  },

  // Bottom Controls
  footerControls: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: Colors.surface.card,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  selectorTitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.text.secondary,
    marginBottom: 12,
    marginLeft: 4,
  },
  bgList: { gap: 12, paddingRight: 20 },
  bgThumbWrap: {
    width: 60, height: 60,
    borderRadius: 10,
    padding: 2,
    backgroundColor: "transparent",
  },
  bgThumbActive: {
    backgroundColor: Colors.brand[400],
  },
  bgThumb: { flex: 1 },
  
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.brand[500],
    paddingVertical: 16,
    borderRadius: 18,
    marginTop: 24,
    gap: 10,
  },
  shareBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#fff",
  },
});
