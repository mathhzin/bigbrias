import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text as NativeText, TextInput, View, useWindowDimensions } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import api from './src/api';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import MovieCard from './src/components/MovieCard';

const Stack = createNativeStackNavigator();

function Navigation() {
  const { user, loading } = useAuth();
  const { theme, dark } = useTheme();
  const navigationTheme = {
    dark,
    colors: {
      primary: theme.accent,
      background: theme.background,
      card: theme.surface,
      text: theme.text,
      border: theme.border,
      notification: theme.accent,
    },
    fonts: {
      regular: { fontFamily: 'System', fontWeight: '400' },
      medium: { fontFamily: 'System', fontWeight: '500' },
      bold: { fontFamily: 'System', fontWeight: '700' },
      heavy: { fontFamily: 'System', fontWeight: '800' },
    },
  };
  if (loading) return <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}><ActivityIndicator color={theme.accent} /></SafeAreaView>;
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        headerTitleStyle: { color: theme.text },
        contentStyle: { backgroundColor: theme.background },
      }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Entrar' }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Cadastrar' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Catalog" component={CatalogScreen} options={{ title: 'Catálogo de Filmes' }} />
            {user.isAdmin ? (
              <Stack.Screen name="Admin" component={AdminScreen} options={{ title: 'Painel Administrativo' }} />
            ) : (
              <>
                <Stack.Screen name="MyMovies" component={MyMoviesScreen} options={{ title: 'Meus Filmes' }} />
                <Stack.Screen name="Watchlists" component={WatchlistsScreen} options={{ title: 'Minhas Listas' }} />
                <Stack.Screen name="Reviews" component={ReviewsScreen} options={{ title: 'Minhas Avaliações' }} />
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function errorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try { await login(email, password); } catch (error) { Alert.alert('Erro', errorMessage(error, 'Não foi possível entrar.')); }
    finally { setBusy(false); }
  };
  return (
    <Screen centered>
      <View style={[styles.authCard, { backgroundColor: theme.surface, borderColor: theme.border, padding: width < 420 ? 20 : 32 }]}>
        <Text style={styles.title}>Sistema de Filmes</Text>
        <Text tone="muted" style={styles.formHint}>Entre para continuar</Text>
        <Input placeholder="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Input placeholder="Senha" value={password} onChangeText={setPassword} secureTextEntry />
        <Button label={busy ? 'Entrando...' : 'Entrar'} onPress={submit} disabled={busy} />
        <Pressable onPress={() => navigation.navigate('Register')} style={styles.authLink}>
          <Text tone="accent" style={styles.link}>Criar conta</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = async () => {
    const normalizedName = name.trim();
    const normalizedEmail = email.trim();

    if (!normalizedName) {
      Alert.alert('Nome obrigatório', 'Digite seu nome.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      Alert.alert('E-mail inválido', 'Digite um e-mail válido, como nome@exemplo.com.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Senha inválida', 'A senha deve conter pelo menos 6 caracteres.');
      return;
    }

    try {
      await register(normalizedName, normalizedEmail, password);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Não foi possível cadastrar.'));
    }
  };
  return (
    <Screen centered>
      <View style={[styles.authCard, { backgroundColor: theme.surface, borderColor: theme.border, padding: width < 420 ? 20 : 32 }]}>
        <Text style={styles.title}>Cadastro</Text>
        <Text tone="muted" style={styles.formHint}>Preencha seus dados para criar a conta.</Text>
        <Input placeholder="Nome" value={name} onChangeText={setName} />
        <Input placeholder="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Text tone="muted" style={styles.fieldHint}>Use um e-mail válido, como nome@exemplo.com.</Text>
        <Input placeholder="Senha" value={password} onChangeText={setPassword} secureTextEntry />
        <Text tone="muted" style={styles.fieldHint}>A senha deve conter pelo menos 6 caracteres.</Text>
        <Button label="Cadastrar" onPress={submit} />
        <Pressable onPress={() => navigation.goBack()} style={styles.authLink}>
          <Text tone="accent" style={styles.link}>Voltar</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

function CatalogScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [movies, setMovies] = useState([]);
  const [ownedMovies, setOwnedMovies] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [watchlists, setWatchlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [newListName, setNewListName] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const { theme, dark, trocarTema } = useTheme();
  const { width } = useWindowDimensions();
  const numColumns = width >= 980 ? 4 : width >= 650 ? 3 : width >= 360 ? 2 : 1;
  const [query, setQuery] = useState('');
  const load = async () => {
    setLoading(true);
    try {
      const [discoverResponse, ownedResponse, listsResponse, reviewsResponse] = await Promise.all([
        api.get('/movies/discover'),
        api.get('/movies/mine'),
        api.get('/watchlists'),
        api.get('/reviews/mine'),
      ]);
      setMovies(discoverResponse.data);
      setOwnedMovies(ownedResponse.data);
      setWatchlists(listsResponse.data);
      setReviews(reviewsResponse.data);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Falha ao carregar o catálogo.'));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);
  const findOwnedMovie = (movie) => ownedMovies.find(
    (owned) => owned.title?.trim().toLowerCase() === movie.title?.trim().toLowerCase(),
  );
  const isMovieInList = (watchlist, movie) => {
    const owned = findOwnedMovie(movie);
    if (!owned) return false;
    return (watchlist.movies || []).some(
      (entry) => (entry.movieId || entry.movie?.id) === owned.id,
    );
  };
  const reviewForMovie = (movie) => {
    const owned = findOwnedMovie(movie);
    return owned ? reviews.find((review) => review.movieId === owned.id) : null;
  };
  const openMovie = (movie) => {
    setSelectedMovie(movie);
    const existingReview = reviewForMovie(movie);
    setRating(existingReview ? String(existingReview.rating) : '');
    setComment(existingReview?.comment || '');
    setNewListName('');
  };
  const closeMovie = () => {
    setSelectedMovie(null);
    setBusyAction('');
  };
  const ensureOwnedMovie = async (movie) => {
    const existing = findOwnedMovie(movie);
    if (existing) return existing;

    const response = await api.post('/movies', {
      title: movie.title,
      originalTitle: movie.originalTitle,
      synopsis: movie.synopsis,
      releaseYear: movie.releaseYear,
      posterUrl: movie.posterUrl,
    });
    setOwnedMovies((current) => [...current, response.data]);
    return response.data;
  };
  const addToMyMovies = async () => {
    if (!selectedMovie) return;
    setBusyAction('add');
    try {
      await ensureOwnedMovie(selectedMovie);
      Alert.alert('Adicionado', `${selectedMovie.title} foi colocado em Meus filmes.`);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Não foi possível adicionar o filme.'));
    } finally {
      setBusyAction('');
    }
  };
  const addReview = async () => {
    if (!selectedMovie) return;
    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      Alert.alert('Nota inválida', 'Digite uma nota inteira de 1 a 5.');
      return;
    }
    setBusyAction('review');
    try {
      const owned = await ensureOwnedMovie(selectedMovie);
      const response = await api.post('/reviews', {
        movieId: owned.id,
        rating: numericRating,
        comment,
      });
      setReviews((current) => [
        response.data,
        ...current.filter((review) => review.id !== response.data.id),
      ]);
      Alert.alert('Avaliação salva', `${selectedMovie.title} foi avaliado com ${numericRating}/5.`);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Não foi possível salvar a avaliação.'));
    } finally {
      setBusyAction('');
    }
  };
  const addToWatchlist = async (watchlist) => {
    if (!selectedMovie) return;
    setBusyAction(`list-${watchlist.id}`);
    try {
      const owned = await ensureOwnedMovie(selectedMovie);
      await api.post(`/watchlists/${watchlist.id}/movies`, { movieId: owned.id });
      const listsResponse = await api.get('/watchlists');
      setWatchlists(listsResponse.data);
      Alert.alert('Lista atualizada', `${selectedMovie.title} foi adicionado à lista ${watchlist.name}.`);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Não foi possível adicionar à lista.'));
    } finally {
      setBusyAction('');
    }
  };
  const createAndAddToWatchlist = async () => {
    if (!selectedMovie) return;
    if (!newListName.trim()) {
      Alert.alert('Nome obrigatório', 'Digite o nome da nova lista.');
      return;
    }
    setBusyAction('new-list');
    try {
      const owned = await ensureOwnedMovie(selectedMovie);
      const created = await api.post('/watchlists', { name: newListName.trim() });
      await api.post(`/watchlists/${created.data.id}/movies`, { movieId: owned.id });
      const listsResponse = await api.get('/watchlists');
      setWatchlists(listsResponse.data);
      setNewListName('');
      Alert.alert('Lista criada', `${selectedMovie.title} foi adicionado à nova lista.`);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Não foi possível criar a lista.'));
    } finally {
      setBusyAction('');
    }
  };
  const visibleMovies = movies.filter((movie) =>
    movie.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const selectedOwnedMovie = selectedMovie ? findOwnedMovie(selectedMovie) : null;
  const selectedReview = selectedMovie ? reviewForMovie(selectedMovie) : null;
  return (
    <SafeAreaView style={[styles.catalog, { backgroundColor: theme.background }]}>
      <View style={styles.catalogInner}>
        <View style={styles.catalogHeader}>
          <View>
            <Text tone="muted" style={styles.eyebrow}>CATÁLOGO DE FILMES</Text>
            <Text style={[styles.catalogTitle, { color: theme.text }]}>Filmes</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable style={[styles.iconButton, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={trocarTema}>
              <Text style={{ color: theme.text }}>{dark ? 'Claro' : 'Escuro'}</Text>
            </Pressable>
            <Pressable style={[styles.iconButton, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={logout}>
              <Text style={{ color: theme.text }}>Sair</Text>
            </Pressable>
          </View>
        </View>

        <TextInput
          placeholder="Buscar por título"
          placeholderTextColor={theme.muted}
          value={query}
          onChangeText={setQuery}
          style={[styles.catalogSearch, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
        />

        <View style={styles.catalogNav}>
          {user.isAdmin ? (
            <Pressable onPress={() => navigation.navigate('Admin')}><Text tone="accent" style={styles.catalogLink}>Painel administrativo</Text></Pressable>
          ) : (
            <>
              <Pressable onPress={() => navigation.navigate('MyMovies')}><Text tone="accent" style={styles.catalogLink}>Meus filmes</Text></Pressable>
              <Pressable onPress={() => navigation.navigate('Watchlists')}><Text tone="accent" style={styles.catalogLink}>Listas</Text></Pressable>
              <Pressable onPress={() => navigation.navigate('Reviews')}><Text tone="accent" style={styles.catalogLink}>Avaliações</Text></Pressable>
            </>
          )}
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={theme.accent} style={styles.catalogLoader} />
        ) : (
          <FlatList
            data={visibleMovies}
            numColumns={numColumns}
            columnWrapperStyle={numColumns > 1 ? styles.catalogGridRow : undefined}
            keyExtractor={(item) => String(item.id ?? item.externalId)}
            key="movie-grid"
            contentContainerStyle={styles.catalogGrid}
            renderItem={({ item }) => (
              <View style={styles.catalogCardWrap}>
                <MovieCard movie={item} onPress={() => openMovie(item)} />
              </View>
            )}
            ListEmptyComponent={<Text style={{ color: theme.muted, padding: 20 }}>Nenhum filme encontrado.</Text>}
          />
        )}
      </View>

      {selectedMovie && (
        <Pressable style={styles.detailBackdrop} onPress={closeMovie}>
          <Pressable
            style={[styles.detailPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={(event) => event.stopPropagation()}
          >
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailScroll}>
              {selectedMovie.posterUrl ? (
                <Image source={{ uri: selectedMovie.posterUrl }} style={styles.detailPoster} resizeMode="cover" />
              ) : null}
              <Text style={[styles.detailTitle, { color: theme.text }]}>{selectedMovie.title}</Text>
              {selectedMovie.releaseYear ? (
                <Text style={{ color: theme.muted, marginTop: 6 }}>{selectedMovie.releaseYear}</Text>
              ) : null}
              <Text style={[styles.detailSynopsis, { color: theme.text }]}>{selectedMovie.synopsis || 'Sinopse indisponível.'}</Text>

              <View style={styles.detailActions}>
                <Pressable
                  disabled={busyAction === 'add' || Boolean(selectedOwnedMovie)}
                  onPress={addToMyMovies}
                  style={[styles.detailActionButton, { backgroundColor: selectedOwnedMovie ? theme.border : theme.button, opacity: busyAction === 'add' || selectedOwnedMovie ? 0.65 : 1 }]}
                >
                  <Text style={[styles.detailActionText, { color: selectedOwnedMovie ? theme.text : theme.buttonText }]}>
                    {busyAction === 'add' ? 'Adicionando...' : selectedOwnedMovie ? 'Adicionado aos meus filmes' : 'Adicionar aos meus filmes'}
                  </Text>
                </Pressable>
              </View>

              <View style={[styles.detailSection, { borderColor: theme.border }]}>
                <View style={styles.reviewSectionHeading}>
                  <Text style={styles.detailSectionTitle}>Avaliar filme</Text>
                  {selectedReview && (
                    <Text tone="accent" style={styles.reviewStatus}>Avaliado</Text>
                  )}
                </View>
                <Input
                  placeholder="Nota (1 a 5)"
                  value={rating}
                  onChangeText={setRating}
                  keyboardType="number-pad"
                />
                <Input
                  placeholder="Comentário"
                  value={comment}
                  onChangeText={setComment}
                />
                <Pressable
                  disabled={busyAction === 'review'}
                  onPress={addReview}
                  style={[styles.detailActionButton, { backgroundColor: theme.button, opacity: busyAction === 'review' ? 0.6 : 1 }]}
                >
                  <Text style={[styles.detailActionText, { color: theme.buttonText }]}>
                    {busyAction === 'review' ? 'Salvando...' : selectedReview ? 'Atualizar avaliação' : 'Salvar avaliação'}
                  </Text>
                </Pressable>
              </View>

              <View style={[styles.detailSection, { borderColor: theme.border }]}>
                <Text style={styles.detailSectionTitle}>Adicionar a uma lista</Text>
                {watchlists.length > 0 ? (
                  <View style={styles.detailListPicker}>
                    {watchlists.map((watchlist) => {
                      const added = isMovieInList(watchlist, selectedMovie);
                      return (
                        <Pressable
                          key={String(watchlist.id)}
                          disabled={added || busyAction === `list-${watchlist.id}`}
                          onPress={() => addToWatchlist(watchlist)}
                          style={[
                            styles.detailListOption,
                            {
                              borderColor: added ? theme.border : theme.accent,
                              backgroundColor: added ? theme.background : 'transparent',
                              opacity: busyAction === `list-${watchlist.id}` ? 0.6 : 1,
                            },
                          ]}
                        >
                          <Text tone={added ? 'muted' : 'accent'} style={styles.detailListOptionText}>
                            {busyAction === `list-${watchlist.id}` ? 'Adicionando...' : added ? `${watchlist.name} · Adicionado` : watchlist.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : (
                  <Text tone="muted" style={styles.fieldHint}>Você ainda não criou listas.</Text>
                )}
                <Input
                  placeholder="Nome da nova lista"
                  value={newListName}
                  onChangeText={setNewListName}
                />
                <Pressable
                  disabled={busyAction === 'new-list'}
                  onPress={createAndAddToWatchlist}
                  style={[styles.detailSecondaryButton, { borderColor: theme.accent, opacity: busyAction === 'new-list' ? 0.6 : 1 }]}
                >
                  <Text tone="accent" style={styles.detailActionText}>
                    {busyAction === 'new-list' ? 'Criando...' : 'Criar lista e adicionar'}
                  </Text>
                </Pressable>
              </View>

              <Pressable onPress={closeMovie} style={styles.detailCloseButton}>
                <Text tone="accent" style={styles.detailClose}>Fechar</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      )}
    </SafeAreaView>
  );
}

function MyMoviesScreen() {
  const { theme } = useTheme();
  const [movies, setMovies] = useState([]);
  const [title, setTitle] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const load = async () => { try { setMovies((await api.get('/movies/mine')).data); } catch (error) { Alert.alert('Erro', errorMessage(error, 'Falha ao carregar.')); } };
  useEffect(() => { load(); }, []);
  const create = async () => {
    if (!title.trim()) {
      Alert.alert('Busca vazia', 'Digite o nome de um filme.');
      return;
    }
    setSearching(true);
    try {
      const response = await api.get('/movies/discover', { params: { query: title.trim() } });
      setResults(response.data);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Não foi possível buscar filmes.'));
    } finally {
      setSearching(false);
    }
  };
  const addFoundMovie = async (movie) => {
    try {
      await api.post('/movies', {
        title: movie.title,
        originalTitle: movie.originalTitle,
        synopsis: movie.synopsis,
        releaseYear: movie.releaseYear,
        posterUrl: movie.posterUrl,
      });
      setTitle('');
      setResults([]);
      await load();
      Alert.alert('Filme adicionado', `${movie.title} foi salvo no catálogo.`);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Não foi possível adicionar o filme.'));
    }
  };
  const remove = async (id) => {
    try { await api.delete(`/movies/${id}`); await load(); } catch (error) { Alert.alert('Erro', errorMessage(error, 'Falha ao remover.')); }
  };
  return (
    <Screen>
      <Text style={styles.title}>Adicionar filme</Text>
      <Input placeholder="Buscar filme pelo título" value={title} onChangeText={setTitle} returnKeyType="search" onSubmitEditing={create} />
      <Button label={searching ? 'Buscando...' : 'Buscar por filme'} onPress={create} disabled={searching} />
      {results.length > 0 && <Text tone="muted" style={styles.formHint}>Escolha um resultado:</Text>}
      <FlatList
        data={results}
        keyExtractor={(item) => String(item.externalId)}
        renderItem={({ item }) => (
          <View style={[styles.searchResult, { borderBottomColor: theme.border }]}>
            {item.posterUrl ? <Image source={{ uri: item.posterUrl }} style={styles.searchPoster} resizeMode="cover" /> : null}
            <View style={styles.itemFlex}>
              <Text style={styles.searchTitle}>{item.title}</Text>
              {item.releaseYear ? <Text tone="muted" style={styles.fieldHint}>{item.releaseYear}</Text> : null}
              <Text tone="muted" numberOfLines={2} style={styles.fieldHint}>{item.synopsis || 'Sinopse indisponível.'}</Text>
              <Pressable onPress={() => addFoundMovie(item)}><Text tone="accent" style={styles.catalogLink}>Adicionar</Text></Pressable>
            </View>
          </View>
        )}
        ListHeaderComponent={movies.length > 0 ? <Text style={styles.subtitle}>Meus filmes</Text> : null}
      />
      {results.length === 0 && (
        <FlatList data={movies} keyExtractor={(item) => String(item.id)} renderItem={({ item }) => <View style={styles.itemRow}><Text style={styles.itemFlex}>{item.title}</Text><Pressable onPress={() => remove(item.id)}><Text tone="danger" style={styles.danger}>Excluir</Text></Pressable></View>} />
      )}
    </Screen>
  );
}

function WatchlistsScreen() {
  const { theme } = useTheme();
  const [lists, setLists] = useState([]);
  const [movies, setMovies] = useState([]);
  const [name, setName] = useState('');
  const [selectedList, setSelectedList] = useState(null);
  const [editingName, setEditingName] = useState('');
  const load = async () => {
    try {
      const [listsResponse, moviesResponse] = await Promise.all([
        api.get('/watchlists'),
        api.get('/movies'),
      ]);
      setLists(listsResponse.data);
      setMovies(moviesResponse.data);
      setSelectedList((current) => {
        if (!current) return null;
        const refreshed = listsResponse.data.find((list) => list.id === current.id) || null;
        if (refreshed) setEditingName(refreshed.name);
        return refreshed;
      });
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Falha ao carregar listas.'));
    }
  };
  useEffect(() => { load(); }, []);
  const create = async () => {
    if (!name.trim()) {
      Alert.alert('Nome obrigatório', 'Digite o nome da lista.');
      return;
    }
    try {
      await api.post('/watchlists', { name });
      setName('');
      await load();
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Falha ao criar lista.'));
    }
  };
  const remove = async (id) => {
    try {
      await api.delete(`/watchlists/${id}`);
      if (selectedList?.id === id) setSelectedList(null);
      await load();
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Falha ao remover lista.'));
    }
  };
  const openList = (list) => {
    setSelectedList(list);
    setEditingName(list.name);
  };
  const renameList = async () => {
    if (!selectedList) return;
    if (!editingName.trim()) {
      Alert.alert('Nome obrigatório', 'Digite o nome da lista.');
      return;
    }
    try {
      await api.put(`/watchlists/${selectedList.id}`, { name: editingName });
      await load();
      setSelectedList((current) => current ? { ...current, name: editingName } : null);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Falha ao renomear lista.'));
    }
  };
  const addMovie = async (movie) => {
    if (!selectedList) return;
    try {
      await api.post(`/watchlists/${selectedList.id}/movies`, { movieId: movie.id });
      await load();
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Falha ao adicionar filme.'));
    }
  };
  const removeMovie = async (movieId) => {
    if (!selectedList) return;
    try {
      await api.delete(`/watchlists/${selectedList.id}/movies/${movieId}`);
      await load();
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Falha ao remover filme.'));
    }
  };
  const selectedMovieIds = new Set(
    (selectedList?.movies || []).map((entry) => entry.movieId || entry.movie?.id),
  );

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Minhas listas</Text>

        <View style={[styles.listCreateCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={styles.sectionLabel}>Nova coleção</Text>
          <View style={styles.createListRow}>
            <View style={styles.createListInput}>
              <Input placeholder="Nome da nova lista" value={name} onChangeText={setName} />
            </View>
            <View style={styles.createListButton}>
              <Button label="Criar lista" onPress={create} />
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Minhas coleções</Text>
            <Text tone="muted" style={styles.sectionDescription}>{lists.length} {lists.length === 1 ? 'lista criada' : 'listas criadas'}</Text>
          </View>
        </View>

        {lists.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={styles.emptyTitle}>Nenhuma lista ainda</Text>
            <Text tone="muted" style={styles.emptyText}>Crie sua primeira coleção acima.</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.listCardPicker}>
            {lists.map((item) => {
              const active = selectedList?.id === item.id;
              return (
                <View
                  key={String(item.id)}
                  style={[
                    styles.listCard,
                    { backgroundColor: theme.surface, borderColor: active ? theme.accent : theme.border },
                    active && styles.listCardActive,
                  ]}
                >
                  <Pressable onPress={() => openList(item)} style={styles.listCardMain}>
                    <Text numberOfLines={2} style={styles.listCardTitle}>{item.name}</Text>
                    <Text tone="muted" style={styles.listCardCount}>{item.movies?.length || 0} filme(s)</Text>
                  </Pressable>
                  <Pressable onPress={() => remove(item.id)} style={styles.listDeleteButton}>
                    <Text tone="danger" style={styles.listDeleteText}>Excluir</Text>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
        )}

        {selectedList && (
          <View style={[styles.listEditor, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.editorHeader}>
              <View style={styles.editorHeaderText}>
                <Text tone="muted" style={styles.editorEyebrow}>EDITANDO LISTA</Text>
                <Text style={styles.editorTitle}>{selectedList.name}</Text>
              </View>
            </View>

            <View style={styles.renameRow}>
              <View style={styles.renameInput}>
                <Input placeholder="Novo nome da lista" value={editingName} onChangeText={setEditingName} />
              </View>
              <View style={styles.renameButton}>
                <Button label="Salvar nome" onPress={renameList} />
              </View>
            </View>

            <View style={styles.editorSection}>
              <View style={styles.sectionHeaderCompact}>
                <Text style={styles.sectionTitle}>Na lista</Text>
                <Text tone="muted" style={styles.sectionDescription}>{(selectedList.movies || []).length} filme(s)</Text>
              </View>

              {(selectedList.movies || []).length === 0 ? (
                <View style={[styles.emptyCardCompact, { borderColor: theme.border }]}>
                  <Text tone="muted" style={styles.emptyText}>Esta lista está vazia.</Text>
                </View>
              ) : (
                (selectedList.movies || []).map((entry) => {
                  const movie = entry.movie;
                  if (!movie) return null;
                  return (
                    <View key={String(movie.id)} style={[styles.listMovieRow, { borderColor: theme.border }]}>
                      {movie.posterUrl ? (
                        <Image source={{ uri: movie.posterUrl }} style={styles.listMoviePoster} resizeMode="cover" />
                      ) : (
                        <View style={[styles.listMoviePoster, styles.posterPlaceholder, { backgroundColor: theme.background }]}>
                          <Text tone="muted" style={styles.posterPlaceholderText}>Sem pôster</Text>
                        </View>
                      )}
                      <View style={styles.listMovieInfo}>
                        <Text numberOfLines={2} style={styles.listMovieTitle}>{movie.title}</Text>
                        {movie.releaseYear ? <Text tone="muted" style={styles.listMovieYear}>{movie.releaseYear}</Text> : null}
                      </View>
                      <Pressable onPress={() => removeMovie(movie.id)} style={styles.removeMovieButton}>
                        <Text tone="danger" style={styles.removeMovieText}>Remover</Text>
                      </Pressable>
                    </View>
                  );
                })
              )}
            </View>

            <View style={styles.editorSection}>
              <View style={styles.sectionHeaderCompact}>
                <Text style={styles.sectionTitle}>Adicionar filmes</Text>
                <Text tone="muted" style={styles.sectionDescription}>Escolha da sua coleção</Text>
              </View>
              {movies.length === 0 ? (
                <View style={[styles.emptyCardCompact, { borderColor: theme.border }]}>
                  <Text tone="muted" style={styles.emptyText}>Nenhum filme disponível.</Text>
                </View>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.availablePicker}>
                  {movies.map((item) => {
                    const alreadyAdded = selectedMovieIds.has(item.id);
                    return (
                      <View
                        key={String(item.id)}
                        style={[
                          styles.availableMovieCard,
                          { backgroundColor: theme.background, borderColor: alreadyAdded ? theme.border : theme.accent },
                          alreadyAdded && { opacity: 0.72 },
                        ]}
                      >
                        {item.posterUrl ? (
                          <Image source={{ uri: item.posterUrl }} style={styles.availablePoster} resizeMode="cover" />
                        ) : (
                          <View style={[styles.availablePoster, styles.posterPlaceholder, { backgroundColor: theme.surface }]}>
                            <Text tone="muted" style={styles.posterPlaceholderText}>Sem pôster</Text>
                          </View>
                        )}
                        <Text numberOfLines={2} style={styles.availableTitle}>{item.title}</Text>
                        <Pressable
                          disabled={alreadyAdded}
                          onPress={() => addMovie(item)}
                          style={[styles.availableAction, alreadyAdded && { borderColor: theme.border }]}
                        >
                          <Text tone={alreadyAdded ? 'muted' : 'accent'} style={styles.availableActionText}>
                            {alreadyAdded ? 'Adicionado' : 'Adicionar'}
                          </Text>
                        </Pressable>
                      </View>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

function ReviewsScreen() {
  const { theme } = useTheme();
  const [reviews, setReviews] = useState([]);
  const [movies, setMovies] = useState([]);
  const [movieId, setMovieId] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const load = async () => {
    try {
      const [reviewsResponse, moviesResponse] = await Promise.all([
        api.get('/reviews/mine'),
        api.get('/movies'),
      ]);
      setReviews(reviewsResponse.data);
      setMovies(moviesResponse.data);
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Falha ao carregar dados.'));
    }
  };
  useEffect(() => { load(); }, []);
  const chooseMovie = (movie) => {
    setMovieId(String(movie.id));
    setSelectedMovie(movie);
  };
  const create = async () => {
    const numericRating = Number(rating);
    if (!selectedMovie || !movieId) {
      Alert.alert('Filme obrigatório', 'Selecione um filme antes de avaliar.');
      return;
    }
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      Alert.alert('Nota inválida', 'Digite uma nota inteira de 1 a 5.');
      return;
    }
    try {
      await api.post('/reviews', { movieId: Number(movieId), rating: numericRating, comment });
      setMovieId('');
      setSelectedMovie(null);
      setRating('');
      setComment('');
      await load();
    } catch (error) {
      Alert.alert('Erro', errorMessage(error, 'Falha ao avaliar.'));
    }
  };
  const remove = async (id) => { try { await api.delete(`/reviews/${id}`); await load(); } catch (error) { Alert.alert('Erro', errorMessage(error, 'Falha ao remover avaliação.')); } };
  return (
    <Screen>
      <Text style={styles.title}>Nova avaliação</Text>
      <Text tone="muted" style={styles.formHint}>Selecione o filme:</Text>
      {movies.length === 0 ? (
        <Text tone="muted" style={styles.fieldHint}>Nenhum filme disponível no catálogo.</Text>
      ) : (
        <FlatList
          horizontal
          data={movies}
          keyExtractor={(item) => String(item.id)}
          style={styles.moviePicker}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => chooseMovie(item)}
              style={[
                styles.movieOption,
                { backgroundColor: theme.surface, borderColor: theme.border },
                selectedMovie?.id === item.id && styles.movieOptionSelected,
              ]}
            >
              {item.posterUrl ? (
                <Image source={{ uri: item.posterUrl }} style={styles.movieOptionPoster} resizeMode="cover" />
              ) : null}
              <Text numberOfLines={2} style={styles.movieOptionTitle}>{item.title}</Text>
            </Pressable>
          )}
        />
      )}
      {selectedMovie && <Text style={styles.selectedMovie}>Filme selecionado: {selectedMovie.title}</Text>}
      <Input placeholder="Nota (1 a 5)" value={rating} onChangeText={setRating} keyboardType="number-pad" />
      <Input placeholder="Comentário" value={comment} onChangeText={setComment} />
      <Button label="Salvar avaliação" onPress={create} />
      <Text style={styles.subtitle}>Minhas avaliações</Text>
      <FlatList
        data={reviews}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={[styles.reviewCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewTitle}>{item.movie?.title}</Text>
              <Text tone="accent" style={styles.reviewRating}>{item.rating}/5</Text>
            </View>
            <Text style={styles.reviewComment}>
              {item.comment?.trim() ? item.comment : 'Sem comentário.'}
            </Text>
            <Pressable onPress={() => remove(item.id)}>
              <Text tone="danger" style={styles.danger}>Excluir avaliação</Text>
            </Pressable>
          </View>
        )}
      />
    </Screen>
  );
}

const ADMIN_ENTITIES = [
  { key: 'users', label: 'Usuários' },
  { key: 'movies', label: 'Filmes' },
  { key: 'reviews', label: 'Avaliações' },
  { key: 'watchlists', label: 'Listas' },
  { key: 'watchlistMovies', label: 'Filmes nas listas' },
];

const ADMIN_FIELDS = {
  users: [
    { key: 'name', label: 'Nome', required: true },
    { key: 'email', label: 'E-mail', required: true, keyboardType: 'email-address', autoCapitalize: 'none' },
    { key: 'password', label: 'Senha', required: true, secureTextEntry: true, createOnly: true },
    { key: 'password', label: 'Nova senha (opcional)', secureTextEntry: true, editOnly: true },
  ],
  movies: [
    { key: 'title', label: 'Título', required: true },
    { key: 'originalTitle', label: 'Título original' },
    { key: 'synopsis', label: 'Sinopse', multiline: true },
    { key: 'releaseYear', label: 'Ano de lançamento', keyboardType: 'number-pad', valueType: 'number' },
    { key: 'posterUrl', label: 'Link do pôster', keyboardType: 'url', autoCapitalize: 'none' },
    { key: 'ownerId', label: 'ID do usuário responsável', keyboardType: 'number-pad', valueType: 'number' },
  ],
  reviews: [
    { key: 'rating', label: 'Nota (1 a 5)', required: true, keyboardType: 'number-pad', valueType: 'number' },
    { key: 'comment', label: 'Comentário', multiline: true },
    { key: 'userId', label: 'ID do usuário', required: true, keyboardType: 'number-pad', valueType: 'number' },
    { key: 'movieId', label: 'ID do filme', required: true, keyboardType: 'number-pad', valueType: 'number' },
  ],
  watchlists: [
    { key: 'name', label: 'Nome da lista', required: true },
    { key: 'userId', label: 'ID do usuário', required: true, keyboardType: 'number-pad', valueType: 'number' },
  ],
  watchlistMovies: [
    { key: 'watchlistId', label: 'ID da lista', required: true, keyboardType: 'number-pad', valueType: 'number' },
    { key: 'movieId', label: 'ID do filme', required: true, keyboardType: 'number-pad', valueType: 'number' },
  ],
};

function adminRecordDetails(entity, item) {
  const listMovies = (item.movies || []).map((entry) => entry.movie?.title).filter(Boolean).join(', ');
  const detailsByEntity = {
    users: [['Nome', item.name], ['E-mail', item.email]],
    movies: [
      ['Título', item.title],
      ['Título original', item.originalTitle],
      ['Ano', item.releaseYear],
      ['Responsável', item.owner?.name || 'Sem responsável'],
      ['Sinopse', item.synopsis],
    ],
    reviews: [
      ['Filme', item.movie?.title],
      ['Nota', item.rating ? `${item.rating}/5` : null],
      ['Avaliação de', item.user?.name],
      ['Comentário', item.comment],
    ],
    watchlists: [
      ['Lista', item.name],
      ['Criada por', item.user?.name],
      ['Filmes', listMovies || 'Nenhum filme'],
    ],
    watchlistMovies: [['Lista', item.watchlist?.name], ['Filme', item.movie?.title]],
  };
  return detailsByEntity[entity] || [];
}

function AdminScreen() {
  const { theme } = useTheme();
  const [entity, setEntity] = useState('users');
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({});
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingKey, setDeletingKey] = useState(null);
  const [feedback, setFeedback] = useState('');
  const fields = ADMIN_FIELDS[entity].filter((field) =>
    (!field.createOnly || !editingItem) && (!field.editOnly || Boolean(editingItem)),
  );
  const selectedEntity = ADMIN_ENTITIES.find((item) => item.key === entity);
  const load = async (selected = entity) => {
    try {
      setRecords((await api.get(`/admin/${selected}`)).data);
    } catch (error) {
      setFeedback(errorMessage(error, 'Não foi possível carregar os registros.'));
    }
  };
  useEffect(() => { load(entity); }, [entity]);

  const resetForm = () => {
    setEditingItem(null);
    setForm({});
  };
  const edit = (item) => {
    setEditingItem(item);
    setForm(ADMIN_FIELDS[entity].reduce((values, { key }) => {
      values[key] = key === 'password' ? '' : item[key] == null ? '' : String(item[key]);
      return values;
    }, {}));
  };
  const remove = async (item) => {
    const key = item.id ? String(item.id) : `${item.watchlistId}-${item.movieId}`;
    setDeletingKey(key);
    try {
      const path = entity === 'watchlistMovies'
        ? `/admin/${entity}/${item.watchlistId}/${item.movieId}`
        : `/admin/${entity}/${item.id}`;
      await api.delete(path);
      setFeedback('Registro excluído.');
      await load();
    } catch (error) {
      setFeedback(errorMessage(error, 'Não foi possível excluir o registro.'));
    } finally {
      setDeletingKey(null);
    }
  };
  const save = async () => {
    const data = {};
    for (const field of fields) {
      const rawValue = form[field.key] || '';
      if (field.required && !rawValue.trim()) {
        Alert.alert('Campo obrigatório', `Preencha: ${field.label}.`);
        return;
      }
      if (!rawValue.trim()) {
        if (editingItem && !field.required && field.key !== 'password') data[field.key] = null;
        continue;
      }
      data[field.key] = field.valueType === 'number' ? Number(rawValue) : rawValue.trim();
    }
    if (entity === 'reviews' && (data.rating < 1 || data.rating > 5)) {
      Alert.alert('Nota inválida', 'A nota deve ser de 1 a 5.');
      return;
    }
    if (fields.some((field) => field.valueType === 'number' && form[field.key]?.trim() && (!Number.isInteger(data[field.key]) || data[field.key] < 1))) {
      Alert.alert('Valor inválido', 'IDs, notas e anos devem ser números inteiros positivos.');
      return;
    }
    setSaving(true);
    try {
      if (editingItem) await api.put(`/admin/${entity}/${editingItem.id}`, data);
      else await api.post(`/admin/${entity}`, data);
      setFeedback(editingItem ? 'Alterações salvas.' : 'Registro adicionado.');
      resetForm();
      await load();
    } catch (error) {
      setFeedback(errorMessage(error, 'Não foi possível salvar o registro.'));
    } finally {
      setSaving(false);
    }
  };
  const startCreate = () => {
    setEditingItem(null);
    setForm({});
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Painel administrativo</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.adminTabs}>
          <View style={styles.row}>
            {ADMIN_ENTITIES.map((item) => (
              <Pressable
                key={item.key}
                onPress={() => { setEntity(item.key); resetForm(); setFeedback(''); }}
                style={[styles.adminTabButton, entity === item.key && { backgroundColor: theme.accent, borderColor: theme.accent }]}
              >
                <Text style={[styles.adminTab, entity === item.key && styles.adminTabActive]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
        {feedback ? <Text tone={feedback.includes('não') || feedback.includes('inválido') ? 'danger' : 'accent'} style={styles.adminFeedback}>{feedback}</Text> : null}

        <View style={[styles.adminFormCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={styles.adminFormTitle}>{editingItem ? `Editar ${selectedEntity.label.toLowerCase()}` : `Adicionar ${selectedEntity.label.toLowerCase()}`}</Text>
          {fields.map((field) => (
            <View key={field.key}>
              <Text tone="muted" style={styles.adminFieldLabel}>{field.label}</Text>
              <Input
                placeholder={field.label}
                value={form[field.key] || ''}
                onChangeText={(value) => setForm((current) => ({ ...current, [field.key]: value }))}
                keyboardType={field.keyboardType}
                autoCapitalize={field.autoCapitalize}
                secureTextEntry={field.secureTextEntry}
                multiline={field.multiline}
                style={field.multiline ? styles.adminMultilineInput : undefined}
              />
            </View>
          ))}
          <View style={styles.adminFormActions}>
            <Button label={saving ? 'Salvando...' : editingItem ? 'Salvar alterações' : 'Adicionar'} onPress={save} disabled={saving} />
            {editingItem && (
              <Pressable onPress={startCreate} style={[styles.adminCancelButton, { borderColor: theme.border }]}>
                <Text tone="muted" style={styles.adminCancelText}>Cancelar edição</Text>
              </Pressable>
            )}
          </View>
        </View>

        <Text style={styles.adminRecordsTitle}>{selectedEntity.label}</Text>
        {records.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text tone="muted" style={styles.emptyText}>Nenhum registro encontrado.</Text>
          </View>
        ) : records.map((item) => (
          <View
            key={item.id ? String(item.id) : `${item.watchlistId}-${item.movieId}`}
            style={[styles.adminRecordCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            {item.id && <Text tone="muted" style={styles.adminRecordId}>Registro #{item.id}</Text>}
            {adminRecordDetails(entity, item).filter(([, value]) => value !== null && value !== undefined && value !== '').map(([label, value]) => (
              <View key={label} style={styles.adminDetailRow}>
                <Text tone="muted" style={styles.adminDetailLabel}>{label}</Text>
                <Text style={styles.adminDetailValue}>{String(value)}</Text>
              </View>
            ))}
            <View style={[styles.adminRecordActions, { borderColor: theme.border }]}>
              {item.id && entity !== 'watchlistMovies' && (
                <Pressable onPress={() => edit(item)} style={styles.adminRecordAction}>
                  <Text tone="accent" style={styles.adminRecordActionText}>Editar</Text>
                </Pressable>
              )}
              <Pressable
                disabled={deletingKey === (item.id ? String(item.id) : `${item.watchlistId}-${item.movieId}`)}
                onPress={() => remove(item)}
                style={styles.adminRecordAction}
              >
                <Text tone="danger" style={styles.adminRecordActionText}>
                  {deletingKey === (item.id ? String(item.id) : `${item.watchlistId}-${item.movieId}`) ? 'Excluindo...' : 'Excluir'}
                </Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

function Text(props) {
  const { theme } = useTheme();
  const { tone, ...nativeProps } = props;
  const color = tone === 'muted'
    ? theme.muted
    : tone === 'accent'
      ? theme.accent
      : tone === 'danger'
        ? theme.danger
        : theme.text;
  return <NativeText {...nativeProps} style={[{ color }, props.style]} />;
}

function Screen({ children, centered = false }) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 420 ? 14 : width < 800 ? 22 : 36;
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[
        styles.content,
        { paddingHorizontal: horizontalPadding },
        centered && styles.centeredContent,
      ]}>
        {children}
      </View>
    </SafeAreaView>
  );
}
function Input(props) {
  const { theme } = useTheme();
  return <TextInput {...props} style={[styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]} />;
}
function Button({ label, onPress, disabled }) {
  const { theme } = useTheme();
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, { backgroundColor: theme.button, opacity: disabled ? 0.5 : 1 }]}
    >
      <Text style={{ color: theme.buttonText, textAlign: 'center', fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export default function App() { return <ThemeProvider><AuthProvider><Navigation /></AuthProvider></ThemeProvider>; }

const styles = StyleSheet.create({
  screen: { flex: 1, width: '100%' }, content: { flex: 1, width: '100%', maxWidth: 1200, alignSelf: 'center', paddingVertical: 20 }, centeredContent: { justifyContent: 'center' }, center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  authCard: { width: '100%', maxWidth: 520, alignSelf: 'center', borderWidth: 1, borderRadius: 16, padding: 28, shadowColor: '#071426', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  authLink: { alignSelf: 'center', padding: 10, marginTop: 8 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 12 }, subtitle: { fontSize: 18, fontWeight: '700', marginTop: 12, marginBottom: 12 }, link: { textAlign: 'center' },
  formHint: { marginBottom: 14 }, fieldHint: { marginTop: -5, marginBottom: 10, fontSize: 12, lineHeight: 18 },
  input: { width: '100%', minHeight: 48, borderWidth: 1, borderRadius: 9, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12 }, button: { width: '100%', minHeight: 48, borderRadius: 9, paddingHorizontal: 16, paddingVertical: 12, marginVertical: 6, alignItems: 'center', justifyContent: 'center' }, row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  item: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#D5E0EE' }, itemRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#D5E0EE', paddingVertical: 10 }, itemFlex: { flex: 1 }, danger: { fontWeight: '700', padding: 8 },
  adminTab: { padding: 10, marginRight: 6, borderWidth: 1, borderColor: '#294363', borderRadius: 6 }, adminTabActive: { backgroundColor: '#183B68', color: '#fff' },
  catalog: { flex: 1 }, catalogInner: { flex: 1, width: '100%', maxWidth: 1040, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 18 },
  catalogHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }, eyebrow: { fontSize: 10, fontWeight: '700', marginBottom: 5 },
  catalogTitle: { fontSize: 32, fontWeight: '800' }, headerActions: { flexDirection: 'row', gap: 8 }, iconButton: { borderWidth: 1, borderRadius: 22, height: 44, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  catalogSearch: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 18 }, catalogNav: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, borderBottomWidth: 1, borderBottomColor: '#294363', paddingBottom: 12, marginBottom: 14 },
  catalogLink: { fontWeight: '700' }, catalogLoader: { marginTop: 60 }, catalogGrid: { paddingBottom: 30 }, catalogGridRow: { gap: 14 }, catalogCardWrap: { flex: 1, minWidth: 0 },
  detailBackdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(3,10,20,0.82)', alignItems: 'center', justifyContent: 'center', padding: 18 },
  detailPanel: { width: '100%', maxWidth: 440, maxHeight: '88%', borderWidth: 1, borderRadius: 10, padding: 20, alignItems: 'center' }, detailPoster: { width: 150, height: 225, borderRadius: 6, marginBottom: 16 },
  detailTitle: { fontSize: 22, fontWeight: '800', textAlign: 'center' }, detailSynopsis: { lineHeight: 21, marginTop: 12, marginBottom: 16, textAlign: 'center' }, detailClose: { fontWeight: '800', padding: 8 },
  detailScroll: { alignItems: 'center', paddingBottom: 4 },
  detailActions: { width: '100%', marginBottom: 8 },
  detailActionButton: { width: '100%', minHeight: 46, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 },
  detailActionText: { fontWeight: '800', textAlign: 'center' },
  detailSection: { width: '100%', borderTopWidth: 1, paddingTop: 14, marginTop: 6 },
  detailSectionTitle: { width: '100%', fontSize: 16, fontWeight: '800', marginBottom: 10 },
  reviewSectionHeading: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reviewStatus: { fontSize: 12, fontWeight: '800', marginBottom: 10 },
  detailListPicker: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  detailListOption: { minHeight: 38, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, justifyContent: 'center' },
  detailListOptionText: { fontWeight: '800', textAlign: 'center' },
  detailSecondaryButton: { width: '100%', minHeight: 42, borderWidth: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 9 },
  detailCloseButton: { alignItems: 'center', paddingTop: 8 },
  searchResult: { flexDirection: 'row', gap: 12, borderBottomWidth: 1, borderBottomColor: '#ddd', paddingVertical: 12 }, searchPoster: { width: 72, height: 108, borderRadius: 6 }, searchTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  moviePicker: { maxHeight: 180, marginBottom: 10 }, movieOption: { width: 110, marginRight: 10, borderWidth: 1, borderColor: '#294363', borderRadius: 8, padding: 8, alignItems: 'center' },
  movieOptionSelected: { borderColor: '#80B7FF', borderWidth: 2 }, movieOptionPoster: { width: 84, height: 126, borderRadius: 5, marginBottom: 6 }, movieOptionTitle: { width: '100%', textAlign: 'center', fontSize: 12, fontWeight: '700' },
  selectedMovie: { fontWeight: '700', marginBottom: 8 },
  listCreateCard: { borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 22 },
  sectionLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8, marginBottom: 10, textTransform: 'uppercase' },
  createListRow: { flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 },
  createListInput: { flexGrow: 1, flexBasis: 280, minWidth: 220 },
  createListButton: { flexGrow: 1, flexBasis: 180, minWidth: 150, paddingBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionHeaderCompact: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '800' },
  sectionDescription: { fontSize: 12, marginTop: 3 },
  emptyCard: { borderWidth: 1, borderRadius: 12, padding: 24, alignItems: 'center', marginBottom: 18 },
  emptyCardCompact: { borderWidth: 1, borderRadius: 10, borderStyle: 'dashed', padding: 18, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  emptyText: { textAlign: 'center' },
  listCardPicker: { maxHeight: 150, marginBottom: 18 },
  listCard: { width: 180, height: 132, borderWidth: 1, borderRadius: 14, marginRight: 12, overflow: 'hidden' },
  listCardActive: { borderWidth: 2, shadowColor: '#071426', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  listCardMain: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingTop: 8 },
  listCardTitle: { width: '100%', textAlign: 'center', fontSize: 14, fontWeight: '800' },
  listCardCount: { fontSize: 12, marginTop: 3 },
  listDeleteButton: { height: 34, borderTopWidth: 1, borderTopColor: '#E4EAF1', alignItems: 'center', justifyContent: 'center' },
  listDeleteText: { fontSize: 12, fontWeight: '800' },
  listEditor: { borderWidth: 1, borderRadius: 16, padding: 16, marginTop: 2, marginBottom: 24 },
  editorHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  editorHeaderText: { flex: 1, marginLeft: 10 },
  editorEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 2 },
  editorTitle: { fontSize: 20, fontWeight: '900' },
  renameRow: { flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#DCE4EE', marginBottom: 16 },
  renameInput: { flexGrow: 1, flexBasis: 280, minWidth: 220 },
  renameButton: { flexGrow: 1, flexBasis: 160, minWidth: 140, paddingBottom: 12 },
  editorSection: { marginBottom: 18 },
  listMovieRow: { minHeight: 74, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10, padding: 8, marginBottom: 8 },
  listMoviePoster: { width: 44, height: 66, borderRadius: 6 },
  listMovieInfo: { flex: 1, paddingHorizontal: 12 },
  listMovieTitle: { fontSize: 14, fontWeight: '800' },
  listMovieYear: { fontSize: 12, marginTop: 3 },
  removeMovieButton: { borderWidth: 1, borderColor: '#E2A3A3', borderRadius: 7, paddingHorizontal: 10, paddingVertical: 8 },
  removeMovieText: { fontSize: 12, fontWeight: '800' },
  availablePicker: { maxHeight: 230 },
  availableMovieCard: { width: 150, minHeight: 220, borderWidth: 1, borderRadius: 12, padding: 8, marginRight: 10, alignItems: 'center' },
  availablePoster: { width: 116, height: 174, borderRadius: 8, marginBottom: 8 },
  posterPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  posterPlaceholderText: { fontSize: 10, textAlign: 'center' },
  availableTitle: { width: '100%', height: 34, textAlign: 'center', fontSize: 12, fontWeight: '800' },
  availableAction: { width: '100%', borderWidth: 1, borderColor: '#80B7FF', borderRadius: 7, alignItems: 'center', paddingVertical: 7, marginTop: 4 },
  availableActionText: { fontSize: 12, fontWeight: '800' },
  reviewCard: { borderWidth: 1, borderColor: '#294363', borderRadius: 8, padding: 14, marginBottom: 10 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  reviewTitle: { flex: 1, fontSize: 16, fontWeight: '800' }, reviewRating: { fontWeight: '800' },
  reviewComment: { lineHeight: 20, marginBottom: 10 },
  adminTabs: { maxHeight: 58, marginBottom: 8 },
  adminTabButton: { borderWidth: 1, borderColor: '#294363', borderRadius: 20, marginRight: 8 },
  adminFormCard: { borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 20 },
  adminFormTitle: { fontSize: 18, fontWeight: '800', marginBottom: 14 },
  adminFeedback: { padding: 10, borderRadius: 8, marginBottom: 12, fontWeight: '700' },
  adminFieldLabel: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
  adminMultilineInput: { minHeight: 96, textAlignVertical: 'top' },
  adminFormActions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  adminCancelButton: { minHeight: 48, borderWidth: 1, borderRadius: 9, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', marginVertical: 6 },
  adminCancelText: { fontWeight: '700' },
  adminRecordsTitle: { fontSize: 20, fontWeight: '800', marginBottom: 10 },
  adminRecordCard: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 },
  adminRecordId: { fontSize: 11, marginBottom: 8 },
  adminDetailRow: { marginBottom: 8 },
  adminDetailLabel: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  adminDetailValue: { fontSize: 14, lineHeight: 20 },
  adminRecordActions: { flexDirection: 'row', justifyContent: 'flex-end', borderTopWidth: 1, paddingTop: 6, marginTop: 4 },
  adminRecordAction: { paddingHorizontal: 10, paddingVertical: 6 },
  adminRecordActionText: { fontWeight: '800' },
});
