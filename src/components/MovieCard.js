import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const MovieCard = ({ movie, onPress }) => {
  const { theme } = useTheme();
  const posterUrl = movie.posterUrl
    || (movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.78 : 1 }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver detalhes de ${movie.title || movie.name}`}
    >
      {posterUrl ? (
        <Image source={{ uri: posterUrl }} style={styles.poster} resizeMode="cover" />
      ) : (
        <View style={[styles.poster, styles.placeholder, { backgroundColor: theme.subtle }]}>
          <Text style={[styles.placeholderText, { color: theme.muted }]}>Sem imagem</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {movie.title || movie.name}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    marginBottom: 18,
  },
  poster: {
    width: '100%',
    aspectRatio: 0.68,
    borderRadius: 6,
  },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  placeholderText: {
    color: '#64748b',
    fontSize: 12,
    textAlign: 'center',
  },
  info: {
    paddingTop: 8,
    minHeight: 42,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
});

export default MovieCard;
