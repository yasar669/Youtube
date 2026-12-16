// Countryball script language (shared infrastructure, Rule 9).
// A scene is written as short text lines instead of hand-placed keyframes; Motion.ts turns the lines into animation.
//
//   cast <id> <flag> x=<px> y=<px> size=<px> [hidden]     an actor; x, y is the ground contact point (bottom centre)
//   stage <name> [key=value ...]                           the opening stage
//   <time> <actor> <action> ["text"] [args] [key=value]    an actor event
//   <time> camera <action> [args] [key=value]              a camera event
//   <time> stage <name> [key=value]                        a stage change (cross-fade)
//   <time> sfx <name> [vol=<dB>] [rate=<x>]                a sound effect
//
// Time: 12.5 (seconds), 1:02.5 (minutes:seconds), +0.4 (after the previous line's start),
// > or >0.3 (after the previous line's end). A line can be named with a leading "name:" and referred to later:
// name+0.4 (after its start), name> or name>0.3 (after its end). A line starting with # is a comment.
// Example:
//   cast fr fransa x=560 y=860 size=230     (flag: a key of Bayraklar.ts or of the video's own flags)
//   0.5 fr enter from=left style=roll
//   A: >0.2 fr say "Is mine."
//   A>0.3 fr hop

export type Params = Record<string, string>;

export type CastEntry = {id: string; flag: string; x: number; y: number; size: number; hidden: boolean; params: Params; line: number};

export type ScriptEvent = {
	index: number;
	line: number;
	time: number;
	target: string; // actor id, "camera", "stage" or "sfx"
	action: string;
	args: string[];
	text?: string;
	params: Params;
	duration: number;
};

export type ParsedScript = {cast: CastEntry[]; stage: {name: string; params: Params}; events: ScriptEvent[]};

export type DurationResolver = (event: Omit<ScriptEvent, 'duration'>) => number;

export const scriptError = (line: number, message: string) => new Error(`Countryball script line ${line}: ${message}`);

const tokenize = (source: string): string[] => {
	const tokens: string[] = [];
	const pattern = /"([^"]*)"|(\S+)/g;
	let match: RegExpExecArray | null;
	while ((match = pattern.exec(source))) tokens.push(match[1] !== undefined ? `"${match[1]}` : match[2]);
	return tokens;
};

const toNumber = (value: string, line: number, what: string) => {
	const n = Number(value);
	if (!Number.isFinite(n)) throw scriptError(line, `${what} is not a number: "${value}"`);
	return n;
};

type Mark = {start: number; end: number};

const parseTime = (token: string, previousStart: number, previousEnd: number, labels: Map<string, Mark>, line: number): number | null => {
	const ref = token.match(/^([A-Za-z]\w*)([>+])(.*)$/);
	if (ref) {
		const mark = labels.get(ref[1]);
		if (!mark) throw scriptError(line, `unknown line name "${ref[1]}" (name a line with "${ref[1]}:" before using it)`);
		const offset = ref[3] ? toNumber(ref[3], line, 'time offset') : 0;
		return (ref[2] === '>' ? mark.end : mark.start) + offset;
	}
	if (token === '>') return previousEnd;
	if (token.startsWith('>')) return previousEnd + toNumber(token.slice(1), line, 'time offset');
	if (token.startsWith('+')) return previousStart + toNumber(token.slice(1), line, 'time offset');
	if (/^\d+:\d+(\.\d+)?$/.test(token)) {
		const [minutes, seconds] = token.split(':');
		return Number(minutes) * 60 + Number(seconds);
	}
	if (/^\d+(\.\d+)?$/.test(token)) return Number(token);
	return null;
};

const splitArguments = (tokens: string[]) => {
	const args: string[] = [];
	const params: Params = {};
	let text: string | undefined;
	for (const token of tokens) {
		if (token.startsWith('"')) text = token.slice(1);
		else if (token.includes('=')) {
			const i = token.indexOf('=');
			params[token.slice(0, i)] = token.slice(i + 1);
		} else args.push(token);
	}
	return {args, params, text};
};

export const parseScript = (source: string, durationOf: DurationResolver): ParsedScript => {
	const cast: CastEntry[] = [];
	const events: ScriptEvent[] = [];
	let stage = {name: 'meadow', params: {} as Params};
	let previousStart = 0;
	let previousEnd = 0;
	const labels = new Map<string, Mark>();
	source.split('\n').forEach((raw, i) => {
		const line = i + 1;
		const content = raw.replace(/\s+#.*$/, '').trim();
		if (!content || content.startsWith('#')) return;
		let tokens = tokenize(content);
		let label: string | undefined;
		if (/^[A-Za-z]\w*:$/.test(tokens[0])) {
			label = tokens[0].slice(0, -1);
			if (labels.has(label)) throw scriptError(line, `line name "${label}" is used twice`);
			tokens = tokens.slice(1);
		}
		if (tokens[0] === 'cast') {
			const [, id, flag, ...rest] = tokens;
			if (!id || !flag) throw scriptError(line, 'cast needs an id and a flag');
			const {args, params} = splitArguments(rest);
			for (const key of ['x', 'y', 'size']) if (params[key] === undefined) throw scriptError(line, `cast ${id} needs ${key}=`);
			cast.push({id, flag, x: toNumber(params.x, line, 'x'), y: toNumber(params.y, line, 'y'), size: toNumber(params.size, line, 'size'), hidden: args.includes('hidden'), params, line});
			return;
		}
		if (tokens[0] === 'stage') {
			const {args, params} = splitArguments(tokens.slice(2));
			if (!tokens[1]) throw scriptError(line, 'stage needs a name');
			stage = {name: tokens[1], params: {...params, ...Object.fromEntries(args.map((a) => [a, 'true']))}};
			return;
		}
		const time = parseTime(tokens[0], previousStart, previousEnd, labels, line);
		if (time === null) throw scriptError(line, `expected a time, cast or stage, got "${tokens[0]}"`);
		const target = tokens[1];
		if (!target) throw scriptError(line, 'missing target after the time');
		let action = tokens[2] ?? '';
		let rest = tokens.slice(3);
		// "stage <name>" and "sfx <name>" carry the name where other lines carry the action
		if (target === 'stage' || target === 'sfx') {
			rest = [action, ...rest];
			action = target === 'stage' ? 'change' : 'play';
		}
		if (!action) throw scriptError(line, `missing action for ${target}`);
		if (target !== 'camera' && target !== 'stage' && target !== 'sfx' && !cast.some((c) => c.id === target)) {
			throw scriptError(line, `unknown actor "${target}" (declare it with cast first)`);
		}
		const {args, params, text} = splitArguments(rest);
		const event = {index: events.length, line, time, target, action, args, text, params};
		const duration = Math.max(0, durationOf(event));
		events.push({...event, duration});
		previousStart = time;
		previousEnd = time + duration;
		if (label) labels.set(label, {start: time, end: time + duration});
	});
	return {cast, stage, events: events.sort((a, b) => a.time - b.time || a.index - b.index)};
};
