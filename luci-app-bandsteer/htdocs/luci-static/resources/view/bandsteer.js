'use strict';
'require view';
'require form';
'require uci';
'require rpc';
'require ui';
'require poll';

var callApplyPrereqs = rpc.declare({
	object: 'bandsteer',
	method: 'apply_prereqs',
	expect: { }
});

var callGetLogs = rpc.declare({
	object: 'bandsteer',
	method: 'get_logs',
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
			_('Automatically steer dual-band clients to higher frequencies using 802.11v.'));

		s = m.section(form.NamedSection, 'config', 'bandsteer', _('Settings'));
		s.anonymous = true;
		s.addremove = false;

		o = s.option(form.Flag, 'enabled', _('Enable Band Steering'));
		o.rmempty = false;

		o = s.option(form.Value, 'min_signal', _('Minimum Signal (dBm)'),
			_('Only steer clients with signal stronger than this value.'));
		o.datatype = 'range(-100, 0)';
		o.default = '-65';

		o = s.option(form.Value, 'interval', _('Check Interval (s)'));
		o.datatype = 'min(10)';
		o.default = '60';

		var wireless_ifaces = uci.sections('wireless', 'wifi-iface');

		o = s.option(form.DynamicList, 'source_ifaces', _('Source Interfaces (Fallback)'),
			_('Clients on these interfaces will be asked to move to Target interfaces (e.g., 2.4GHz).'));
		for (var i = 0; i < wireless_ifaces.length; i++) {
			var iface = wireless_ifaces[i];
			o.value(iface['.name'], (iface.ssid || iface['.name']) + ' (' + iface.device + ')');
		}

		o = s.option(form.DynamicList, 'target_ifaces', _('Target Interfaces (Priority)'),
			_('Clients will be steered to these interfaces (e.g., 5GHz/6GHz). Order matters for priority.'));
		for (var i = 0; i < wireless_ifaces.length; i++) {
			var iface = wireless_ifaces[i];
			o.value(iface['.name'], (iface.ssid || iface['.name']) + ' (' + iface.device + ')');
		}

		o = s.option(form.Button, '_apply_prereqs', _('Apply 802.11k/v Prerequisites'),
			_('Enables required protocols on selected interfaces and reloads Wi-Fi.'));
		o.inputstyle = 'apply';
		o.onclick = function(ev) {
			return callApplyPrereqs().then(function(res) {
				if (res && res.changed) {
					ui.addNotification(null, E('p', _('Prerequisites applied and Wi-Fi reloaded.')));
				} else {
					ui.addNotification(null, E('p', _('Prerequisites were already enabled.')));
				}
			}).catch(function(err) {
				ui.addNotification(null, E('p', _('Failed: ') + err));
			});
		};

		// Live Log Section
		var log_section = m.section(form.NamedSection, 'config', 'bandsteer', _('Live Steering Log'));

		// CSS variables ensure this looks native in both Light (Bootstrap) and Dark (Material/Argon) themes
		var log_box = E('pre', { 
			'class': 'cbi-section-node', 
			'style': 'max-height: 300px; overflow-y: auto; padding: 15px; font-family: monospace; font-size: 12px; white-space: pre-wrap; word-break: break-all; border: 1px solid var(--border-color-medium, #ccc); background: var(--background-color-high, #f9f9f9); color: var(--text-color, #333); border-radius: 4px;' 
		}, _('Loading logs...'));

		poll.add(function() {
			return callGetLogs().then(function(res) {
				if (res && res.logs) {
					var lines = res.logs.split('\n').reverse();
					var html = '';
					for (var i = 0; i < lines.length; i++) {
						var line = lines[i];
						if (line.trim() == '') continue;
						// Theme-safe syntax highlighting
						line = line.replace(/([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})/g, '<strong style="color:var(--primary-color, #0066cc)">$&</strong>');
						line = line.replace(/Steering request/g, '<span style="color:#28a745">Steering request</span>');
						line = line.replace(/Unknown/g, '<em>Unknown Device</em>');
						html += line + '\n';
					}
					log_box.innerHTML = html || _('No steering events logged yet.');
				}
			});
		}, 5); // Auto-refresh every 5 seconds

		log_section.render = function() {
			return E('div', { 'class': 'cbi-section' }, [
				E('h3', _('Recent Activity (Auto-Refreshing)')),
				log_box
			]);
		};

		return m.render();
	}
});

