#!/usr/bin/env node

const { readFile, writeFile } = require("node:fs/promises");
const { parseArgs, styleText } = require("node:util");

function showUsage() {
	console.log(styleText("cyan", "Uso:"));
	console.log("  node analizar.js --file texto.txt");
	console.log("  node analizar.js -f texto.txt -o resumen.txt");
	console.log("");
	console.log(styleText("cyan", "Opciones:"));
	console.log("  -f, --file     Ruta del archivo de texto a analizar. Obligatorio.");
	console.log("  -o, --output   Ruta del archivo donde guardar el resumen. Opcional.");
	console.log("  -h, --help     Muestra este modo de uso y finaliza.");
}

function countLines(contents) {
	if (contents.length === 0) {
		return 0;
	}

	const lines = contents.split(/\r?\n/);
	if (lines[lines.length - 1] === "") {
		return lines.length - 1;
	}

	return lines.length;
}

function countWords(contents) {
	const trimmed = contents.trim();

	if (trimmed === "") {
		return 0;
	}

	return trimmed.split(/\s+/).length;
}

async function main() {
	const { values } = parseArgs({
		args: process.argv.slice(2),
		options: {
			file: { type: "string", short: "f" },
			output: { type: "string", short: "o" },
			help: { type: "boolean", short: "h" },
		},
		strict: false,
	});

	if (values.help || !values.file) {
		showUsage();
		return;
	}

	try {
		const contents = await readFile(values.file, { encoding: "utf-8" });
		const lines = countLines(contents);
		const words = countWords(contents);
		const characters = contents.length;

		console.log(styleText("green", `Archivo: ${values.file}`));
		console.log(styleText("yellow", `Lineas: ${lines}`));
		console.log(styleText("yellow", `Palabras: ${words}`));
		console.log(styleText("yellow", `Caracteres: ${characters}`));

		if (values.output) {
			const summary = [
				`Archivo: ${values.file}`,
				`Lineas: ${lines}`,
				`Palabras: ${words}`,
				`Caracteres: ${characters}`,
			].join("\n");

			await writeFile(values.output, summary, { encoding: "utf-8" });
			console.log(styleText("cyan", `Resumen guardado en ${values.output}`));
		}
	} catch (error) {
		console.error(styleText("red", `Error: ${error.message}`));
	}
}

main();
