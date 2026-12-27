import { registerSW } from 'virtual:pwa-register';
import { AppElement } from './ui/app-element';

customElements.define('frd-app', AppElement);

registerSW();
