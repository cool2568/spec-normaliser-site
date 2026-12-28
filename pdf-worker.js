// The pdf.js worker with our polyfills loaded first (see polyfills.js). GlobalWorkerOptions.workerSrc points here.
// pdf.js imports this file itself, as a "fake worker", where it cannot start a real one (Node), and takes
// WorkerMessageHandler from its exports.
import './polyfills.js';
export * from './vendor/pdf.worker.mjs';
