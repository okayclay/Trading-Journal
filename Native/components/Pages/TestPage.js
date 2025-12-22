import React, {useState, useEffect} from 'react';
import {SafeAreaView, View, Text, ScrollView, StyleSheet} from 'react-native';
import Constants from 'expo-constants';

export default function App()
{
  const [account, setAccount] = useState();

  const grabData = async() => 
  {
    const result = await fetch('https://api.spotify.com/v1/me/shows?offset=0&limit=20')
    const data = result.json();
    console.log(data);
  }

  useEffect(() => 
  {
    grabData();
  }, []);

  if(!account) return null;

  return (
    <SafeAreaView>
      <ScrollView>
        <Text>Need something here</Text>
      </ScrollView>
    </SafeAreaView>
  )
}