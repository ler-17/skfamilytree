import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import { useEffect } from 'react';
import { tree } from './familytree.js';

export default function App() {
  useEffect(() => {
    console.log('familytree loaded:', tree.people.size);
    console.log(JSON.stringify([...tree.people.values()], null, 2));
  }, []);

  return <p>{tree.people.size} people, {tree.marriageList.length} marriages</p>;
}