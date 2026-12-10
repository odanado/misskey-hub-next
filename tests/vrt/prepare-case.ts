/** Apply the same visible document state to both builds; never mask content. */
export async function prepareCase(page: any, options: { detailsOpen?: boolean; pauseVideoAtSeconds?: number | null } = {}) {
	return page.evaluate(async ({ detailsOpen, pauseVideoAtSeconds }) => {
		let expanded = 0;
		if (detailsOpen) for (const element of document.querySelectorAll("details")) {
			element.open = true;
			expanded++;
		}
		const videos = [...document.querySelectorAll("video")];
		if (pauseVideoAtSeconds !== null && pauseVideoAtSeconds !== undefined) {
			const wait = (video: HTMLVideoElement, event: string) => new Promise<void>((accept, reject) => {
				const finish = () => { cleanup(); accept(); };
				const fail = () => { cleanup(); reject(new Error("Video preparation failed: " + video.currentSrc)); };
				const cleanup = () => { clearTimeout(timer); video.removeEventListener(event, finish); video.removeEventListener("error", fail); };
				const timer = setTimeout(fail, 15000);
				video.addEventListener(event, finish, { once: true });
				video.addEventListener("error", fail, { once: true });
			});
			for (const video of videos) {
				video.pause();
				if (video.error) throw new Error("Video failed: " + video.currentSrc);
				if (video.readyState < 2) await wait(video, "loadeddata");
				if (video.currentTime !== pauseVideoAtSeconds) {
					const seeked = wait(video, "seeked");
					video.currentTime = pauseVideoAtSeconds;
					await seeked;
				}
				video.pause();
			}
		}
		return { expandedDetails: expanded, pausedVideos: pauseVideoAtSeconds === null || pauseVideoAtSeconds === undefined ? 0 : videos.length };
	}, options);
}
