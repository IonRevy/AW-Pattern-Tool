// The page inside the tool's frame: Anchor Watch's own main page, mounted as the app
// mounts it. Outside the app it runs on its own simulated people, groups and chat (the
// stand-ins in the app's lib/social.ts and lib/backend.ts). The pattern behind it is the
// app's own (components/PatternBackdrop.svelte), and a pattern file is run the way the app
// runs it (lib/patternBox.ts), so what shows here is what the app will show.
import { mount } from 'svelte';
import '../app/app.css';
import Main from '../app/App.svelte';
import { files } from '../app/lib/patternFiles.svelte';
import { startTheme } from '../app/lib/theme';
import { bridge, type Bridge } from './bridge.svelte';

// This is a public page: the app's main page is not to ask a visitor for the microphone.
if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('There is no microphone on this page.', 'NotAllowedError'));

// The files tried here are the tool's, sent in from its editor: none is kept by this page.
files.keeping = false;
files.list = [];

startTheme();
mount(Main, { target: document.getElementById('app')! });

declare global {
  interface Window {
    patternBridge?: Bridge;
  }
}
window.patternBridge = bridge;
// The frame's own load can come before the tool listens for it, so it says so itself.
window.parent.postMessage('pattern-tool-frame-ready', location.origin);
