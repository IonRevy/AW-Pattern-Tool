import { mount } from 'svelte';
// The app's own tokens and shared pieces (.btn, .field, hr), so the tool looks like the app.
import '../app/app.css';
import App from './App.svelte';

export default mount(App, { target: document.getElementById('app')! });
