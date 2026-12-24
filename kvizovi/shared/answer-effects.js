const QuizAnswerEffects = (() => {
    const duration = 850;
    const perimeter = [
        [0, 0], [28, 0], [64, 0], [100, 0], [100, 38], [100, 76],
        [100, 100], [70, 100], [34, 100], [0, 100], [0, 62], [0, 25]
    ];
    let layer;
    let affectedButtons = [];

    function reset() {
        if (layer) {
            layer.remove();
            layer = null;
        }
        affectedButtons.forEach(button => {
            button.classList.remove("quiz-answer-correct", "quiz-answer-shattered");
        });
        affectedButtons = [];
    }

    function shatter(button) {
        const rect = button.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const appearance = getComputedStyle(button);
        const pane = document.createElement("div");
        pane.className = "quiz-glass-pane";
        Object.assign(pane.style, {
            left: `${rect.left}px`, top: `${rect.top}px`,
            width: `${rect.width}px`, height: `${rect.height}px`
        });

        // Each triangle contains the same button face, clipped along its cracks.
        // Moving the pieces also breaks up the answer's text or coin icon.
        perimeter.forEach((point, index) => {
            const next = perimeter[(index + 1) % perimeter.length];
            const center = [48, 44];
            const points = [center, point, next];
            const x = (center[0] + point[0] + next[0]) / 3;
            const y = (center[1] + point[1] + next[1]) / 3;
            const shard = document.createElement("span");
            shard.className = "quiz-glass-shard";
            shard.innerHTML = button.innerHTML;
            Object.assign(shard.style, {
                backgroundColor: appearance.backgroundColor,
                border: appearance.border,
                borderRadius: appearance.borderRadius,
                color: appearance.color,
                font: appearance.font,
                padding: appearance.padding,
                opacity: appearance.opacity,
                clipPath: `polygon(${points.map(p => `${p[0]}% ${p[1]}%`).join(", ")})`,
                transformOrigin: `${x}% ${y}%`
            });
            shard.style.setProperty("--shard-x", `${(x - 50) * (1.1 + Math.random())}px`);
            shard.style.setProperty("--shard-y", `${(y - 50) * 1.1 + 60 + Math.random() * 35}px`);
            shard.style.setProperty("--shard-turn", `${(x - 50) * 1.4}deg`);
            shard.style.setProperty("--shard-delay", `${90 + Math.random() * 45}ms`);

            const edge = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            edge.setAttribute("viewBox", "0 0 100 100");
            edge.setAttribute("preserveAspectRatio", "none");
            edge.classList.add("quiz-glass-edge");
            const outline = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
            outline.setAttribute("points", points.map(p => p.join(",")).join(" "));
            outline.setAttribute("vector-effect", "non-scaling-stroke");
            edge.append(outline);
            shard.append(edge);
            pane.append(shard);
        });

        layer.append(pane);
        button.classList.add("quiz-answer-shattered");
    }

    function play(buttons, selectedButton) {
        reset();
        affectedButtons = Array.from(buttons);
        selectedButton.classList.add("quiz-answer-correct");

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return 500;
        }

        layer = document.createElement("div");
        layer.className = "quiz-glass-layer";
        layer.setAttribute("aria-hidden", "true");
        document.body.append(layer);
        affectedButtons.forEach(button => {
            if (button !== selectedButton) shatter(button);
        });
        return duration;
    }

    return { play, reset };
})();
