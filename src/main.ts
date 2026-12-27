import { registerSW } from 'virtual:pwa-register';
import { AppElement } from './ui/app-element';
import { BiddingBoxElement } from './ui/bidding-box-element';
import { HandElement } from './ui/hand-element';
import { MenuElement } from './ui/menu-element';
import { TableElement } from './ui/table-element';

// The parts first: the root widget uses them as soon as it is defined.
customElements.define('frd-table', TableElement);
customElements.define('frd-hand', HandElement);
customElements.define('frd-bidding-box', BiddingBoxElement);
customElements.define('frd-menu', MenuElement);
customElements.define('frd-app', AppElement);

const update = registerSW({
  onNeedRefresh() {
    document.querySelector<AppElement>('frd-app')?.offerUpdate(() => void update(true));
  },
});
