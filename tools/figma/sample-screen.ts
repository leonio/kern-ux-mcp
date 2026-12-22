/**
 * The sample screen the KERN Import plugin ships with: a short Antrag page
 * with the parts the kit maps (Kopfzeile, header, section, cards in a grid,
 * a form with a fieldset, fields and buttons, a footer). render_page input.
 */
export const SAMPLE_SCREEN = {
	heading: "Wohngeld beantragen",
	header: {
		title: "Land Schleswig-Holstein",
		navigation: [
			{ label: "Start", href: "/" },
			{ label: "Leistungen", href: "/leistungen" },
			{ label: "Kontakt", href: "/kontakt" },
		],
	},
	contentBlocks: [
		{
			kind: "section",
			section: {
				headingText: "Bevor Sie beginnen",
				paragraphs: [
					"Der Antrag dauert etwa 15 Minuten. Halten Sie Ihren Mietvertrag und Ihre Einkommensnachweise bereit.",
				],
			},
		},
		{
			kind: "grid",
			grid: {
				columns: 2,
				columnsContent: [
					[
						{
							kind: "card",
							card: {
								header: { title: "Wer hat Anspruch?", titleLevel: 3 },
								body: "Mieterinnen und Mieter mit geringem Einkommen.",
							},
						},
					],
					[
						{
							kind: "card",
							card: {
								header: { title: "Welche Unterlagen?", titleLevel: 3 },
								body: "Mietvertrag, Einkommensnachweise, Ausweis.",
							},
						},
					],
				],
			},
		},
		{
			kind: "form",
			form: {
				actions: { submitLabel: "Weiter", secondaryLabel: "Zurück" },
				contentBlocks: [
					{
						kind: "fieldset",
						fieldset: {
							legend: "Ihre Anschrift",
							contentBlocks: [
								{
									kind: "field",
									field: {
										type: "text",
										name: "strasse",
										label: "Straße und Hausnummer",
									},
								},
								{
									kind: "field",
									field: { type: "text", name: "plz", label: "Postleitzahl" },
								},
								{
									kind: "field",
									field: { type: "text", name: "ort", label: "Ort" },
								},
							],
						},
					},
					{
						kind: "field",
						field: {
							type: "email",
							name: "email",
							label: "E-Mail-Adresse",
							hint: "Wir schicken Ihnen die Eingangsbestätigung.",
						},
					},
				],
			},
		},
	],
	footer: {
		columns: [
			{
				heading: "Service",
				links: [
					{ label: "Kontakt", href: "/kontakt" },
					{ label: "Barrierefreiheit", href: "/barrierefreiheit" },
				],
			},
		],
	},
} as const;
