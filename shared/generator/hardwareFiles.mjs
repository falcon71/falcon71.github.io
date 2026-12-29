// The two files with which a pilot brings the H events of a unit into the tools for hardware panels: the client events
// of SPAD.neXt (XML) and the presets of FSUIPC (myevents.txt).

/**
 * @param {{label: string, name: string}[]} events `name` is the H event without `H:`, `label` what the tool lists it as
 * @returns {{spadNext: string, fsuipc: string}} The content of the two files
 */
export function hardwareFiles(events) {
	if (events.length === 0) throw new Error('No events for the hardware files');
	for (const field of ['label', 'name']) {
		const seen = new Set();
		for (const event of events) {
			const value = event[field];
			// Anything else would need escaping in one file or the other
			if (!/^[A-Za-z0-9_]+$/.test(value)) throw new Error(`The ${field} "${value}" of an event is not made of letters, digits and _`);
			if (seen.has(value)) throw new Error(`Two events have the ${field} "${value}"`);
			seen.add(value);
		}
	}
	return {
		spadNext: [
			'<?xml version="1.0" encoding="utf-8"?>',
			'<CustomClientEvents xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">',
			...events.map(({label, name}) => `  <CustomClientEvent Name="${label}" EventID="H:${name}" />`),
			'</CustomClientEvents>',
			'',
		].join('\n'),
		fsuipc: events.map(({label, name}) => `${label}#(>H:${name})\n`).join(''),
	};
}
