import { useState } from 'react'
import './App.css'
import FamilyTreeApp from './FamilyTreeApp.jsx'
import { useEffect } from 'react';
import { tree } from './familytree.js';

export default function App() {
  useEffect(() => {
    console.log('familytree loaded:', tree.people.size);
    console.log(JSON.stringify([...tree.people.values()], null, 2));
  }, []);

  return <FamilyTreeApp />;
}