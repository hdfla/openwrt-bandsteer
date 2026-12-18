#!/usr/bin/ucode
import { cursor } from 'uci';

const uci = cursor();

return {
	apply_prereqs: function() {
		const ifaces = uci.get('bandsteer', 'config', 'interfaces') || [];
		let changed = false;

		for (let iface in ifaces) {
			if (uci.get('wireless', iface, 'ieee80211k') != '1') {
				uci.set('wireless', iface, 'ieee80211k', '1');
				changed = true;
			}
			if (uci.get('wireless', iface, 'bss_transition') != '1') {
				uci.set('wireless', iface, 'bss_transition', '1');
				changed = true;
			}
		}

		if (changed) {
			uci.commit('wireless');
			// Run in background to avoid blocking the LuCI UI response
			system('wifi reload >/dev/null 2>&1 &');
		}

		return { status: "ok", changed: changed };
	}
};

