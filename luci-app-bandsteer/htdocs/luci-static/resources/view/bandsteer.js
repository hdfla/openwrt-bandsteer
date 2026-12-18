'use strict';
'require view';
'require form';
'require uci';
'require rpc';
'require ui';

var callApplyPrereqs = rpc.declare({
	object: 'bandsteer',
	method: 'apply_prereqs',
	expect: { }
});

return view.extend({
	load: function() {
		return Promise.all([
			uci.load('bandsteer'),
			uci.load('wireless')
		]);
	},

	render: function() {
		var m, s, o;

		m = new form.Map('bandsteer', _('Band Steering'),
			_('Simple 802.11v band steering. Automatically asks dual-band clients to move to higher bands.'));

		s = m.section(form.NamedSection, 'config', 'bandsteer', _('Settings'));
		s.anonymous = true;
		s.addremove = false;

		o = s.option(form.Flag, 'enabled', _('Enable Band Steering'));
		o.rmempty = false;

		o = s.option(form.Value, 'min_signal', _('Minimum Signal Strength (dBm)'),
			_('Only steer clients with signal stronger than this value.'));
		o.datatype = 'range(-100, 0)';
		o.default = '-65';

		o = s.option(form.Value, 'interval', _('Check Interval (seconds)'));
		o.datatype = 'min(10)';
		o.default = '60';

		o = s.option(form.DynamicList, 'interfaces', _('Wireless Interfaces'),
			_('Select the wifi-ifaces to monitor. The script automatically groups them by SSID and frequency.'));

		var wireless_ifaces = uci.sections('wireless', 'wifi-iface');
		for (var i = 0; i < wireless_ifaces.length; i++) {
			var iface = wireless_ifaces[i];
			var name = iface['.name'];
			var ssid = iface.ssid || name;
			o.value(name, ssid + ' (' + name + ')');
		}

		o = s.option(form.Button, '_apply_prereqs', _('Apply Prerequisites'),
			_('Enables 802.11k and 802.11v (BSS Transition) on selected interfaces and reloads Wi-Fi.'));
		o.inputstyle = 'apply';
		o.onclick = function(ev) {
			return callApplyPrereqs().then(function(res) {
				if (res && res.changed) {
					ui.addNotification(null, E('p', _('Wireless prerequisites applied and Wi-Fi reloaded.')));
				} else {
					ui.addNotification(null, E('p', _('Prerequisites were already enabled.')));
				}
			}).catch(function(err) {
				ui.addNotification(null, E('p', _('Failed to apply: ') + err));
			});
		};

		return m.render();
	}
});

