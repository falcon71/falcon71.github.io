/**
 * The single source for every explained term. <Term> builds its tooltip from here.
 */
export interface GlossaryEntry {
	/** The written-out form */
	expansion?: string;
	/** One or two sentences, plain text */
	text: string;
}

export const glossary: Record<string, GlossaryEntry> = {
	lorem: {
		expansion: 'Lorem ipsum',
		text: 'Dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.',
	},
};
