(() => {
	'use strict';

	const widget = document.createElement('aside');
	widget.className = 'hobby-chat-widget';
	widget.innerHTML = `
		<section class="hobby-chat-panel" id="hobby-chat-panel" aria-labelledby="hobby-chat-title" hidden>
			<header class="hobby-chat-header">
				<h2 class="hobby-chat-title" id="hobby-chat-title">Student hobby chat</h2>
				<button class="hobby-chat-close" type="button" aria-label="Close chat">×</button>
			</header>
			<p class="hobby-chat-intro">Share your name and hobbies, then explore them with a few questions.</p>
			<div class="hobby-chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div>
			<form class="hobby-chat-form">
				<label class="visually-hidden" for="hobby-chat-input">Your message</label>
				<input class="hobby-chat-input" id="hobby-chat-input" maxlength="300" autocomplete="off" required placeholder="Type your answer…">
				<button class="hobby-chat-send" type="submit">Send</button>
			</form>
			<button class="hobby-chat-reset" type="button">Start over</button>
		</section>
		<button class="hobby-chat-launcher" type="button" aria-expanded="false" aria-controls="hobby-chat-panel">Chat with a student buddy</button>
	`;
	document.body.append(widget);

	const panel = widget.querySelector('.hobby-chat-panel');
	const launcher = widget.querySelector('.hobby-chat-launcher');
	const closeButton = widget.querySelector('.hobby-chat-close');
	const resetButton = widget.querySelector('.hobby-chat-reset');
	const form = widget.querySelector('.hobby-chat-form');
	const input = widget.querySelector('.hobby-chat-input');
	const messages = widget.querySelector('.hobby-chat-messages');
	const questions = [
		'What do you enjoy most about {hobby}?',
		'How did you first get interested in {hobby}?',
		'What would you like to learn or try next with {hobby}?',
	];
	let studentName = '';
	let hobbies = [];
	let questionNumber = 0;
	let stage = 'name';

	function addMessage(text, speaker) {
		const message = document.createElement('div');
		message.className = `hobby-chat-message ${speaker}`;
		message.textContent = text;
		messages.append(message);
		messages.scrollTop = messages.scrollHeight;
	}

	function startConversation() {
		studentName = '';
		hobbies = [];
		questionNumber = 0;
		stage = 'name';
		messages.replaceChildren();
		addMessage("Hi! I'm your student buddy. What's your name?", 'bot');
	}

	function parseHobbies(answer) {
		return answer
			.split(/,|\s+(?:and|&)\s+/i)
			.map(hobby => hobby.trim().replace(/^(?:i\s+(?:like|love|enjoy)\s+|my\s+hobbies\s+include\s+)/i, ''))
			.filter(Boolean)
			.slice(0, 5);
	}

	function askNextQuestion() {
		const hobby = hobbies[questionNumber % hobbies.length];
		const question = questions[Math.floor(questionNumber / hobbies.length) % questions.length];
		questionNumber += 1;
		addMessage(question.replace('{hobby}', hobby), 'bot');
	}

	launcher.addEventListener('click', () => {
		panel.hidden = false;
		launcher.setAttribute('aria-expanded', 'true');
		launcher.hidden = true;
		input.focus();
	});

	function closeChat() {
		panel.hidden = true;
		launcher.hidden = false;
		launcher.setAttribute('aria-expanded', 'false');
		launcher.focus();
	}

	closeButton.addEventListener('click', closeChat);
	resetButton.addEventListener('click', () => {
		startConversation();
		input.focus();
	});

	form.addEventListener('submit', event => {
		event.preventDefault();
		const answer = input.value.trim();
		if (!answer) {
			input.focus();
			return;
		}
		addMessage(answer, 'student');
		input.value = '';

		if (stage === 'name') {
			studentName = answer.slice(0, 60);
			stage = 'hobbies';
			addMessage(`Nice to meet you, ${studentName}! What hobbies do you enjoy? List a few, separated by commas or “and”.`, 'bot');
			input.focus();
			return;
		}

		if (stage === 'hobbies') {
			hobbies = parseHobbies(answer);
			if (!hobbies.length) {
				addMessage('Please tell me at least one hobby, such as reading or football.', 'bot');
				input.focus();
				return;
			}
			stage = 'questions';
			addMessage(`Those sound fun, ${studentName}! Let's talk about them.`, 'bot');
			askNextQuestion();
			input.focus();
			return;
		}

		addMessage(`Thanks for sharing, ${studentName}!`, 'bot');
		askNextQuestion();
		input.focus();
	});

	startConversation();
})();
