<script lang="ts">
	// what journy is and how to play, in plain text below the game. new visitors read it, and it's
	// the only text search engines get (the help dialog isn't part of the prerendered page)
	const questions = [
		{
			question: 'Is journy free?',
			answer: 'Yes. It runs in your browser with no account and no download.'
		},
		{
			question: 'When is there a new puzzle?',
			answer:
				'Every day at midnight, your time. Everyone gets the same daily challenge, so you can compare results with friends.'
		},
		{
			question: 'Can I play more than once a day?',
			answer:
				'Yes. Practice mode has unlimited puzzles and shows the whole map, which makes it a good way to learn the US states.'
		},
		{
			question: 'Which states count as neighbors?',
			answer:
				"States that share a border line. Corners don't count, so Arizona and Colorado are not neighbors. Alaska and Hawaii aren't part of the game because they don't border another state."
		}
	];
</script>

<section class="mx-auto max-w-xl space-y-4 border-t border-surface-200-800 pt-8 pb-4 text-sm">
	<h1 class="h4">journy: the daily US states geography game</h1>
	<p>
		Every day you get a start state and a target state. Name the states in between to connect them
		on the map, in as few guesses as you can.
	</p>

	<h2 class="h5">How to play</h2>
	<ul class="list-disc space-y-1 pl-5">
		<li>Type a state that helps connect the start to the target, then guess.</li>
		<li>Guesses can be in any order. They only need to link up in the end.</li>
		<li>You get three more guesses than the shortest route needs.</li>
		<li>🟩 is on a shortest route, 🟧 is next to one, and 🟥 is out of the way.</li>
	</ul>
	<p>
		For example, to get from Texas to Alabama you could guess Louisiana, then Mississippi. That's
		two guesses, the shortest route there is.
	</p>

	<h2 class="h5">Questions</h2>
	<dl class="space-y-3">
		{#each questions as { question, answer } (question)}
			<div>
				<dt class="font-semibold">{question}</dt>
				<dd>{answer}</dd>
			</div>
		{/each}
	</dl>
</section>
