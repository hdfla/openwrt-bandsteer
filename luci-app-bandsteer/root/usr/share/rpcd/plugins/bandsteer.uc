#!/usr/bin/ucode
import { cursor } from 'uci';
import { popen } from 'fs';

const uci = cursor();

return {
	apply_prereqs: function() {
		const src = uci.get('bandsteer', 'config', 'source_ifaces') || [];
		const tgt = uci.get('bandsteer', 'config', 'target_ifaces') || [];
		const ifaces = concat(src, tgt);
		let changed = false;

		for (let iface in ifaces) {
			if (uci.get('wireless', iface, 'ieee80211k') != '1') { uci.set('wireless', iface, 'ieee80211k', '1'); changed = true; }
			if (uci.get('wireless', iface, 'bss_transition') != '1') { uci.set('wireless', iface, 'bss_transition', '1'); changed = true; }
		}

		if (changed) {
			uci.commit('wireless');
			system('wifi reload >/dev/null 2>&1 &');
		}
		return { status: "ok", changed: changed };
	},

	get_logs: function() {
		let p = popen('logread -e bandsteer -n 50', 'r');
		let out = p ? p.read('all') : '';
		if (p) p.close();
		return { logs: out };
	}
};

