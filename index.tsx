import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// ⚠️ CAMBIA ESTO POR TU IP (la que viste en ipconfig):
const API_URL = "http://192.168.1.3:3000"; 

export default function App() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(null);
  const [cargando, setCargando] = useState(true);

  // ACTIVIDAD D: Persistencia de sesión (se ejecuta al abrir la app)
  useEffect(() => {
    async function revisarSesion() {
      const tokenGuardado = await SecureStore.getItemAsync('userToken');
      if (tokenGuardado) {
        setToken(tokenGuardado);
      }
      setCargando(false);
    }
    revisarSesion();
  }, []);

  // ACTIVIDAD A: Manejo de Login
  const ejecutarLogin = async () => {
    if (!usuario || !password) return Alert.alert("Error", "Llena los campos");
    
    try {
      const respuesta = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password })
      });
      
      const resultado = await respuesta.json();

      if (resultado.token) {
        await SecureStore.setItemAsync('userToken', resultado.token); // Guardar token
        setToken(resultado.token);
        Alert.alert("Éxito", "Token generado y guardado");
      } else {
        Alert.alert("Error", "Usuario o clave incorrecta");
      }
    } catch (error) {
      Alert.alert("Error de conexión", "Asegúrate que el server esté prendido y la IP sea correcta");
    }
  };

  const cerrarSesion = async () => {
    await SecureStore.deleteItemAsync('userToken');
    setToken(null);
  };

  if (cargando) return <ActivityIndicator size="large" style={{flex:1}} />;

  // PANTALLA DE BIENVENIDA (Si ya tiene token)
  if (token) {
    return (
      <View style={styles.container}>
        <Text style={styles.titulo}>✅ Sesión Iniciada</Text>
        <Text style={styles.subtitulo}>El token está guardado en SecureStore</Text>
        <Button title="Cerrar Sesión" color="red" onPress={cerrarSesion} />
      </View>
    );
  }

  // PANTALLA DE LOGIN
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Taller Autenticación JWT</Text>
      <TextInput placeholder="Usuario (admin)" style={styles.input} onChangeText={setUsuario} value={usuario} />
      <TextInput placeholder="Password (123)" style={styles.input} onChangeText={setPassword} value={password} secureTextEntry />
      <Button title="Ingresar" onPress={ejecutarLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', padding: 20 },
  titulo: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  subtitulo: { fontSize: 16, color: 'gray', marginBottom: 30, textAlign: 'center' },
  input: { width: '100%', height: 50, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 15, marginBottom: 15 }
});