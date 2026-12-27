// Draws what /api/visitor, a function of this site, was told about you. Replace this page with your own.
const SIGNALS = {
    is_vpn: 'VPN', is_tor: 'Tor', is_pubproxy: 'Public proxy', is_resproxy: 'Residential proxy',
    is_mobproxy: 'Mobile proxy', is_dcproxy: 'Datacenter proxy', is_ispproxy: 'ISP proxy', is_hosting: 'Server',
    is_relay: 'Privacy relay', is_smtp: 'Mail server',
};

const card = document.getElementById('visitor');
const response = await fetch('/api/visitor');
const visitor = response.ok ? await response.json() : null;
card.replaceChildren(...(visitor === null ? [note('Nobody looked you up: check VPNDETECTION_API_KEY and the edge function\'s log.')] : draw(visitor)));

function draw({ ip, matched, signals, error, result }) {
    const summary = el('div', { className: 'summary' }, [
        el('h2', { className: 'address', translate: false }, [ip ?? 'Unknown address']),
        el('p', { className: `outcome ${matched ? 'match' : 'pass'}` }, [matched ? `Gets in, marked: ${signals.join(', ')}` : 'Gets in']),
    ]);
    if (result === undefined) {
        return [summary, note(`No answer came (${error}), so you got in unchecked.`)];
    }
    if (result.is_bogon) {
        return [summary, note('A private address, which is what you have on your own machine, so there was nothing to look up.')];
    }
    const { location, asn, company, hostname } = result;
    const place = [location?.city, location?.country_name].filter(Boolean).join(', ');
    const facts = el('dl', {}, [
        fact('Location', place && `${location.flag_emoji} ${place}`),
        fact('Network', asn?.asn ? `AS${asn.asn} ${asn.name}` : ''),
        fact('Company', company?.name, company === undefined),
        fact('Hostname', hostname),
    ]);
    const list = el('ul', { className: 'signals' }, Object.entries(SIGNALS).map(([flag, name]) => {
        const state = result[flag] === undefined ? 'absent' : (result[flag] ? 'yes' : 'no');
        const row = el('li', {}, [name, el('span', { className: 'state' }, [state === 'absent' ? 'not in your plan' : state])]);
        row.dataset.state = state;
        return row;
    }));
    return [summary, facts, el('h3', {}, ['Behind it']), list];
}

function fact(name, value, missing = false) {
    const known = Boolean(value);
    return el('div', {}, [
        el('dt', {}, [name]),
        el('dd', { className: known ? '' : 'unknown' }, [known ? value : (missing ? 'Not in your plan' : 'Not known')]),
    ]);
}

function note(text) {
    return el('p', { className: 'note' }, [text]);
}

function el(tag, props, children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
}
