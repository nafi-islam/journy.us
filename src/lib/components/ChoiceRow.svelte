<script lang="ts">
	// a row of choices with one picked (skeleton's segmented control): game mode and practice region
	import { SegmentedControl } from '@skeletonlabs/skeleton-svelte';

	interface Props {
		label: string; // for screen readers
		testid: string;
		value: string;
		choices: { value: string; text: string; locked?: boolean }[];
		onpick: (value: string) => void;
	}

	let { label, testid, value, choices, onpick }: Props = $props();
</script>

<SegmentedControl
	class="w-full max-w-md"
	aria-label={label}
	data-testid={testid}
	{value}
	onValueChange={(details) => details.value && onpick(details.value)}
>
	<SegmentedControl.Control class="border border-surface-200-800 p-1">
		<SegmentedControl.Indicator class="border border-primary-500 bg-primary-500/15" />
		<!-- relative puts the names above the highlight -->
		{#each choices as choice (choice.value)}
			<SegmentedControl.Item
				value={choice.value}
				disabled={choice.locked}
				class="relative flex-auto px-1.5 font-note text-base data-[state=checked]:filter-none sm:text-lg"
			>
				<SegmentedControl.ItemText class="data-[state=checked]:text-primary-700-300"
					>{choice.text}</SegmentedControl.ItemText
				>
				<SegmentedControl.ItemHiddenInput />
			</SegmentedControl.Item>
		{/each}
	</SegmentedControl.Control>
</SegmentedControl>
