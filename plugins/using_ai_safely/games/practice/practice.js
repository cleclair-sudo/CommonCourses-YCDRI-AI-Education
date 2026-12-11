const techHelpAnswer = 'McArthur Library offers free Tech Help, including one-on-one help with email, devices, accounts, and other technology questions.\n\nYou can ask the Information Desk staff on the second floor for help, including whether they can help with an AI question or point you toward a resource. To make an appointment with the Technology Coordinator, call (207) 286-9326 or email cleclair@mcarthurlibrary.org.\n\nServices generally require an appointment and depend on availability.';

const examples = {
    tech: {
        question: 'Can you help me open a website on my laptop?',
        answer: 'Of course! Let’s take it one step at a time:\n\n1. Open a web browser, such as Chrome, Edge, or Safari.\n2. Press Ctrl and L together. On a Mac, press Command and L instead.\n3. Type the website address, then press Enter.\n\nIn Chrome on Windows or a Chromebook, press Ctrl and T to open a new browser window. Which part would you like help with?',
        mistake: {
            claim: '“Press Ctrl and T to open a new browser window.”',
            correction: 'In Chrome, Ctrl + T opens a new tab, not a new window. Ctrl + N opens a new window.',
            source: 'https://support.google.com/chrome/answer/157179',
            sourceLabel: 'Check Chrome keyboard shortcuts'
        },
        revisions: [
            {
                choice: 'What is the address bar?',
                question: 'What is the address bar? Please explain it simply.',
                answer: 'The address bar is the long box near the top of your browser. It shows the address of the website you’re visiting, and you can type a new address there.\n\nThink of it as the place where you tell the browser where you want to go.'
            },
            {
                choice: 'How do I open another tab?',
                question: 'How do I open another browser tab with the keyboard?',
                answer: 'Press Ctrl and T together. On a Mac, press Command and T.\n\nA new tab should open in your browser. Your first page stays open in its own tab, so you can go back to it.'
            }
        ]
    },
    help: {
        question: 'Where can I get help with AI or other tech issues?',
        answer: 'AI stands for “automated intelligence.”\n\n' + techHelpAnswer,
        mistake: {
            claim: '“AI stands for automated intelligence.”',
            correction: 'AI stands for artificial intelligence.',
            source: 'https://csrc.nist.gov/glossary/term/artificial_intelligence',
            sourceLabel: 'Check the NIST definition'
        },
        revisions: [
            {
                choice: 'Does Tech Help cost anything?',
                question: 'Does McArthur Library charge for Tech Help?',
                answer: 'No. McArthur Library lists its Tech Help services at no cost.\n\nServices generally require an appointment and are subject to availability, so it’s a good idea to contact the library first.'
            },
            {
                choice: 'Do I need an appointment?',
                question: 'Do I need an appointment for Tech Help at McArthur Library?',
                answer: 'The library says its Tech Help services generally require an appointment and depend on availability. You can contact the Technology Coordinator at (207) 286-9326 or cleclair@mcarthurlibrary.org.\n\nThe second-floor Information Desk staff can also help with technology questions.'
            }
        ]
    },
    facts: {
        question: 'Tell me a funny or surprising animal fact.',
        answer: 'Here’s a strange one: an octopus has two hearts and blue blood.\n\nIts hearts pump blood to the gills and around the rest of its body. As for the blue blood—no, the octopus isn’t royalty. Its blood uses a copper-containing protein to carry oxygen.',
        mistake: {
            claim: '“An octopus has two hearts and blue blood.”',
            correction: 'An octopus has three hearts, not two. Its blood really is blue.',
            source: 'https://www.smithsonianmag.com/science-nature/ten-wild-facts-about-octopuses-they-have-three-hearts-big-brains-and-blue-blood-7625828/',
            sourceLabel: 'Check Smithsonian’s octopus facts'
        },
        revisions: [
            {
                choice: 'What do its hearts do?',
                question: 'What do an octopus’s hearts do?',
                answer: 'They help move blood to the gills, where it picks up oxygen, and around the rest of the body.\n\nA little more plumbing than we’re used to!'
            },
            {
                choice: 'Why is its blood blue?',
                question: 'Why is an octopus’s blood blue?',
                answer: 'Octopus blood uses a copper-containing protein called hemocyanin to carry oxygen. The copper makes the blood appear blue.\n\nOur blood uses a different, iron-containing protein called hemoglobin, which makes it red.'
            }
        ]
    }
};

const followUps = {
    tech: [
        [
            {
                choice: 'What if I make a typo?',
                question: 'What if I make a typo in a website address?',
                answer: 'No problem. Press Ctrl and L together—or Command and L on a Mac—to select the address bar again. Type the correct address and press Enter.\n\nBefore entering information on a site, check that the address is the one you intended to visit.'
            },
            {
                choice: 'What happens when I press Enter?',
                question: 'What happens when I type a website address and press Enter?',
                answer: 'Your browser tries to open that website. If the address is correct and you’re connected to the internet, the page should appear.\n\nIf it doesn’t, check the spelling of the address and try again.'
            }
        ],
        [
            {
                choice: 'How do I use the keyboard on a page?',
                question: 'How can I move around a website using my keyboard?',
                answer: 'Try pressing Tab to move between links and buttons. Press Shift and Tab to move backward, and Enter to activate the selected item.\n\nLook for an outline or highlight showing where you are. Some websites work better with a keyboard than others.'
            },
            {
                choice: 'Can I make the page larger?',
                question: 'How can I make a website easier to read on my laptop?',
                answer: 'You can try zooming in. In many browsers, hold Ctrl and press the plus key. On a Mac, use Command and the plus key.\n\nTo return to the usual size, press Ctrl and 0, or Command and 0 on a Mac.'
            }
        ],
        [
            {
                choice: 'How do I check a website?',
                question: 'How can I tell whether I’m on the right website?',
                answer: 'Check the address carefully for unfamiliar words or misspellings. If a link came from an unexpected message, consider going to the organization’s official website yourself instead.\n\nA site can look convincing and still be misleading, so stop and ask for help if you’re unsure.'
            },
            {
                choice: 'What should I keep private?',
                question: 'What information should I avoid sharing when asking AI for computer help?',
                answer: 'Leave out passwords, account numbers, and verification codes. You can usually describe a problem without sharing them.\n\nFor example, “I can’t sign in” is enough to start; you don’t need to give the AI your password.'
            }
        ],
        [
            {
                choice: 'Where to get help with AI or other tech issues?',
                question: 'Where can I get help with AI or other tech issues?',
                answer: techHelpAnswer
            },
            {
                choice: 'What if the steps look different?',
                question: 'What if the computer instructions don’t match what I see?',
                answer: 'Stop before changing anything you’re unsure about. Device and browser versions can look different, and my instructions might be out of date.\n\nYou can ask for steps for your particular device, check the maker’s support page, or get help from someone you trust.'
            }
        ]
    ],
    help: [
        [
            {
                choice: 'How do I make an appointment?',
                question: 'How can I make a Tech Help appointment?',
                answer: 'Call McArthur Library at (207) 286-9326 or email cleclair@mcarthurlibrary.org to ask for an appointment with the Technology Coordinator. Tell them briefly what you’d like help with so they can let you know what’s available.'
            },
            {
                choice: 'Can I ask in person?',
                question: 'Can I ask someone at the library in person?',
                answer: 'Yes. McArthur Library says its Information Desk staff on the second floor can help with technology questions.\n\nSome services generally require an appointment, so the staff can help you figure out what to do next.'
            }
        ],
        [
            {
                choice: 'Can they help with my device?',
                question: 'Can Tech Help assist with phones or laptops?',
                answer: 'McArthur Library lists minor computer and laptop repair, plus phone and tablet diagnostics. It says phone and tablet repairs aren’t offered.\n\nContact the library to describe the issue and check availability; some services may require a liability waiver.'
            },
            {
                choice: 'Can they help with email?',
                question: 'Can McArthur Library help me with email?',
                answer: 'Yes. The library lists one-on-one help with email, as well as account setup and recovery among its Tech Help services. Contact them to make an appointment and explain what you need.'
            }
        ],
        [
            {
                choice: 'Can I ask about AI?',
                question: 'Can I ask McArthur Library for help with an AI question?',
                answer: 'You can ask the Information Desk or Technology Coordinator whether they can help with your question or point you toward a useful resource. Explain what you’re trying to do, and they can let you know what help is available.'
            },
            {
                choice: 'Are there tech classes?',
                question: 'Does McArthur Library offer technology classes?',
                answer: 'The library’s technology page describes classes and learning resources, but programs can change. Contact the library or check its current website to find out what’s available now.'
            }
        ],
        [
            {
                choice: 'What should I bring?',
                question: 'What should I bring to a Tech Help appointment?',
                answer: 'When you make the appointment, describe the issue and ask what to bring. If it’s about a device, the staff can tell you whether bringing the device would be useful.\n\nKeep passwords and verification codes private, and ask questions if you’re unsure about a request.'
            },
            {
                choice: 'What if I’m not sure what to ask?',
                question: 'What if I don’t know how to explain my tech problem?',
                answer: 'That’s okay. Start with what you were trying to do and what happened instead. You don’t need to know the technical words.\n\nFor example: “I’m trying to open my email, but I can’t find it.”'
            }
        ]
    ],
    facts: [
        [
            {
                choice: 'Tell me another animal fact',
                question: 'Do you know another funny animal fact?',
                answer: 'Wombats produce cube-shaped poop. Yes, really.\n\nResearchers have studied how their intestines help form those surprisingly boxy droppings. Nature apparently didn’t get the memo that everything has to be round.'
            },
            {
                choice: 'Can an octopus taste with its arms?',
                question: 'Can an octopus taste things with its arms?',
                answer: 'It can! The suckers on an octopus’s arms are sensitive to touch and taste.\n\nImagine being able to taste your dinner by picking it up. Handy, though perhaps not ideal for shaking hands.'
            }
        ],
        [
            {
                choice: 'Can an octopus change color?',
                question: 'Can an octopus change color to hide?',
                answer: 'Yes. Octopuses have special cells in their skin that let them change color and pattern. They can use those changes to help blend in with their surroundings.\n\nSome can even change the texture of their skin.'
            },
            {
                choice: 'Are those arms or tentacles?',
                question: 'Does an octopus have arms or tentacles?',
                answer: 'Those are eight arms. Their undersides have rows of suckers.\n\nPeople often say “tentacles,” but “arms” is the usual term for an octopus’s eight limbs.'
            }
        ],
        [
            {
                choice: 'Is an octopus a fish?',
                question: 'Is an octopus a kind of fish?',
                answer: 'No. An octopus is a mollusk, which puts it in a broad group that also includes snails and clams.\n\nThat may be hard to picture when you compare an octopus with a garden snail!'
            },
            {
                choice: 'Why is wombat poop square?',
                question: 'How does wombat poop end up cube-shaped?',
                answer: 'Researchers found that different parts of a wombat’s intestine stretch differently, helping shape the droppings into cubes as they form.\n\nIt’s an unusual bit of animal engineering, and scientists have actually studied it.'
            }
        ],
        [
            {
                choice: 'Could an AI get a fact wrong?',
                question: 'Could an AI make up a funny animal fact?',
                answer: 'Absolutely. I can make mistakes or repeat a claim that sounds entertaining but isn’t true.\n\nIf you want to share a surprising fact, it’s worth checking a reliable source first.'
            },
            {
                choice: 'Where can I check these facts?',
                question: 'Where can I check the octopus and wombat facts?',
                answer: 'For octopuses, you could look at the National Wildlife Federation’s octopus guide or Smithsonian’s articles about octopuses. National Geographic has also reported on wombats and their cube-shaped droppings.\n\nLook for the original article and check that it actually supports the claim.'
            }
        ]
    ],
    check: [
        [
            {
                choice: 'Tell AI what the park says',
                question: 'The park’s official page says a pass is required year-round. Was your answer correct?',
                answer: 'No—you’re right to question it. My earlier answer was wrong, and I’m sorry.\n\nThe park service page says an entrance pass is required year-round. Check its current page for the pass options that apply to your visit.'
            },
            {
                choice: 'Ask AI to correct itself',
                question: 'I checked the park service page, and it says a pass is required. Please correct your answer.',
                answer: 'You’re right, and I’m sorry for the mistake. Here’s the correction:\n\nAcadia’s park service page says an entrance pass is required year-round. Check the current page for pass options and the details that apply to your visit.'
            }
        ],
        [
            {
                choice: 'Ask why AI got it wrong',
                question: 'Why might an AI give me the wrong answer so confidently?',
                answer: 'AI can produce a plausible-sounding answer even when the information is wrong or out of date. The confident wording can make the mistake harder to spot.\n\nThat’s why it helps to check important claims against a reliable source, as you did here.'
            },
            {
                choice: 'Ask if repeating helps',
                question: 'Would asking the same AI the question again prove which answer is right?',
                answer: 'Not on its own. I might repeat the mistake, or give you a different answer that hasn’t been checked either.\n\nFor this question, the park service’s current page is a better place to verify the rule.'
            }
        ],
        [
            {
                choice: 'Ask why the source matters',
                question: 'Why is the National Park Service a useful source for this question?',
                answer: 'The National Park Service manages Acadia and publishes information about its entrance passes. That makes its official page a useful place to check the current rule, rather than relying on an unsupported answer from me.'
            },
            {
                choice: 'Ask what to look for',
                question: 'What should I look for on the park service page?',
                answer: 'Look for the “Entrance Passes” section. Start with whether a pass is required, then look at the options and details that apply to your visit.\n\nCheck the current page before making plans, since prices and rules can change.'
            }
        ],
        [
            {
                choice: 'Ask about changing rules',
                question: 'Could the entrance pass rules or prices change?',
                answer: 'Yes, they could. Prices, rules, and available passes can change, so I’d check the park’s official page again close to your visit rather than relying on an older answer.'
            },
            {
                choice: 'Ask when to double-check',
                question: 'When should I double-check something an AI tells me?',
                answer: 'It’s especially worth checking information that could affect your plans, money, health, or safety.\n\nLook for a current, reliable source. If it’s still unclear, contact the organization involved or ask a qualified professional.'
            }
        ],
        [
            {
                choice: 'Ask what to do if unsure',
                question: 'What if I still can’t tell which pass I need?',
                answer: 'I’d contact the park directly using the contact information on its official website. You can explain your plans and ask which current pass options apply to you.'
            },
            {
                choice: 'Summarize what we learned',
                question: 'What is the main lesson from this example?',
                answer: 'The main takeaway: an answer can sound confident and still be wrong.\n\nFor an important detail like an entrance requirement, check a current, reliable source before acting on it. In this example, that was the park service’s page.'
            }
        ]
    ]
};

function saveActivity(moduleId) {
    const status = document.getElementById('saveStatus');
    const retry = document.getElementById('retrySave');
    const errorsOnly = status.hasAttribute('data-errors-only');
    const feedback = document.getElementById('saveFeedback');
    if (feedback) feedback.hidden = true;
    status.textContent = errorsOnly ? '' : 'Saving your progress...';
    retry.hidden = true;
    saveProgress(courseId, moduleId).then(() => {
        status.textContent = errorsOnly ? '' : 'Your progress is saved.';
    }).catch(error => {
        console.error('Could not save progress:', error);
        if (feedback) {
            const chat = document.getElementById('chat');
            chat.appendChild(feedback);
            feedback.hidden = false;
        }
        status.textContent = 'Your progress could not be saved. You can try again.';
        retry.hidden = false;
        if (feedback) feedback.parentElement.scrollTop = feedback.parentElement.scrollHeight;
        retry.onclick = () => saveActivity(moduleId);
    });
}

function makeChat() {
    const chat = document.getElementById('chat');
    const form = document.getElementById('messageForm');
    const input = document.getElementById('messageInput');
    const status = document.getElementById('messageStatus');
    const send = document.getElementById('sendMessage');
    const cancel = document.getElementById('cancelMessage');
    const actions = document.querySelectorAll('.suggestion-choice');
    let pending = null;
    let prepareButton;
    let timer;

    function addMessage(text, sender) {
        const message = document.createElement('div');
        message.className = `chat-message ${sender}-message generated-message`;
        const speaker = document.createElement('span');
        speaker.className = 'chat-speaker';
        speaker.textContent = sender === 'user' ? 'You: ' : 'AI example: ';
        message.append(speaker, document.createTextNode(text));
        chat.appendChild(message);
        chat.scrollTop = chat.scrollHeight;
        return message;
    }

    function clearDraft() {
        clearTimeout(timer);
        pending = null;
        input.value = '';
        send.disabled = true;
        cancel.hidden = true;
        status.textContent = 'Choose a suggestion. It will send automatically.';
    }

    function typeReply(text, onComplete) {
        const reply = addMessage('', 'assistant');
        reply.setAttribute('aria-hidden', 'true');
        const content = document.createTextNode('');
        reply.appendChild(content);
        const chars = Array.from(text);
        let count = 0;

        const finish = () => {
            const complete = reply.cloneNode(true);
            complete.removeAttribute('aria-hidden');
            reply.replaceWith(complete);
            chat.scrollTop = chat.scrollHeight;
            onComplete();
        };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            content.textContent = text;
            finish();
            return;
        }
        const type = () => {
            count = Math.min(count + 3, chars.length);
            content.textContent = chars.slice(0, count).join('');
            chat.scrollTop = chat.scrollHeight;
            if (count === chars.length) {
                finish();
                return;
            }
            timer = setTimeout(type, 30);
        };
        type();
    }

    function prepare(question, answer, onReply, event) {
        clearDraft();
        pending = { question, answer, onReply };
        prepareButton = event.currentTarget;
        const keyboard = event.detail === 0;
        status.textContent = 'Typing your message. It will send automatically.';
        cancel.hidden = false;
        if (keyboard) input.focus();

        const chars = Array.from(question);
        let count = 0;
        const finish = () => {
            input.value = question;
            send.disabled = false;
            form.requestSubmit();
        };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            finish();
            return;
        }
        const type = () => {
            count = Math.min(count + 3, chars.length);
            input.value = chars.slice(0, count).join('');
            input.scrollTop = input.scrollHeight;
            if (count === chars.length) {
                finish();
                return;
            }
            timer = setTimeout(type, 50);
        };
        type();
    }

    cancel.addEventListener('click', () => {
        clearDraft();
        prepareButton.focus();
    });

    form.addEventListener('submit', event => {
        event.preventDefault();
        if (!pending || send.disabled) return;
        const message = pending;
        clearDraft();
        actions.forEach(button => { button.disabled = true; });
        addMessage(message.question, 'user');
        const thinking = addMessage('Thinking', 'assistant');
        thinking.classList.add('thinking-message');
        status.textContent = 'Waiting for the example response.';

        const respond = () => {
            thinking.remove();
            typeReply(message.answer, () => {
                actions.forEach(button => { button.disabled = false; });
                status.textContent = 'Choose a suggestion. It will send automatically.';
                message.onReply();
            });
        };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) respond();
        else timer = setTimeout(respond, 600);
    });

    return {
        prepare,
        reset() {
            clearDraft();
            chat.querySelectorAll('.generated-message').forEach(message => message.remove());
        },
        archive(section) {
            chat.insertBefore(section, chat.querySelector('.generated-message'));
        },
        finish() {
            status.textContent = 'Conversation complete. Choose a starting question in the chat to try again.';
            const message = addMessage(
                'That’s the end of this practice conversation. Choose a starting question earlier in the chat to try again.',
                'assistant'
            );
            message.tabIndex = -1;
            message.focus();
        },
        reveal(id, titleId) {
            const section = document.getElementById(id);
            section.hidden = false;
            if (section.parentElement === chat) {
                chat.appendChild(section);
            } else {
                chat.scrollTop = chat.scrollHeight;
            }
            document.getElementById(titleId).focus();
        }
    };
}

function makeFollowUps(chat, sectionId, buttonSelector, onFirstReply, onFinish) {
    const section = document.getElementById(sectionId);
    const buttons = section.querySelectorAll(buttonSelector);
    let stages = [];
    let turn = 0;

    function show(focus) {
        buttons.forEach((button, index) => {
            button.textContent = stages[turn][index].choice;
        });
        if (focus) {
            chat.reveal(sectionId, sectionId);
        } else {
            section.hidden = false;
        }
    }

    buttons.forEach((button, index) => {
        button.addEventListener('click', event => {
            const reply = stages[turn][index];
            chat.prepare(reply.question, reply.answer, () => {
                turn += 1;
                if (turn === stages.length) {
                    section.hidden = true;
                    if (onFinish) onFinish();
                    else chat.finish();
                    return;
                }
                show(true);
                if (turn === 1 && onFirstReply) onFirstReply(reply);
            }, event);
        });
    });

    return {
        start(questions, focus = true) {
            stages = questions;
            turn = 0;
            show(focus);
        },
        reset() {
            section.hidden = true;
            stages = [];
            turn = 0;
        }
    };
}

function setupAsking() {
    const choices = document.querySelectorAll('.example-choice');
    if (!choices.length) return;

    const chat = makeChat();
    const dialog = document.getElementById('endingDialog');
    const endingOptions = document.getElementById('endingOptions');
    const review = document.getElementById('reviewEnding');
    let currentExample;

    function showEnding() {
        dialog.showModal();
        document.getElementById('endingTitle').focus();
    }

    document.getElementById('closeEnding').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => review.focus());
    review.addEventListener('click', showEnding);
    document.getElementById('restartAsking').addEventListener('click', () => window.location.reload());

    const suggestions = makeFollowUps(chat, 'firstExample', '.revision-choice', () => {
        saveActivity('module_4');
    }, () => {
        const mistake = currentExample.mistake;
        document.getElementById('endingClaim').textContent = mistake.claim;
        document.getElementById('endingCorrection').textContent = mistake.correction;
        document.getElementById('endingSource').href = mistake.source;
        document.getElementById('endingSourceLabel').textContent = mistake.sourceLabel;
        endingOptions.hidden = false;
        showEnding();
    });

    choices.forEach(button => {
        button.addEventListener('click', event => {
            const example = examples[button.value];
            currentExample = example;
            endingOptions.hidden = true;
            suggestions.reset();
            chat.reset();
            chat.prepare(example.question, example.answer, () => {
                chat.archive(document.getElementById('startingOptions'));
                suggestions.start([example.revisions, ...followUps[button.value]]);
            }, event);
        });
    });
}

function setupChecking() {
    const sourceForm = document.getElementById('sourceForm');
    if (!sourceForm) return;

    const chat = makeChat();
    const suggestions = makeFollowUps(chat, 'checkSuggestions', '.check-follow-up');
    let followUpsStarted = false;
    document.getElementById('prepareCheck').addEventListener('click', event => {
        suggestions.reset();
        followUpsStarted = false;
        sourceForm.reset();
        document.getElementById('checkChoices').hidden = true;
        document.getElementById('answerForm').reset();
        document.getElementById('checkSource').hidden = true;
        document.getElementById('checkFinish').hidden = true;
        document.getElementById('sourceFeedback').textContent = '';
        document.getElementById('answerFeedback').textContent = '';
        chat.reset();
        chat.prepare(
            'Do I need an entrance pass to visit Acadia National Park?',
            "No, you don't need an entrance pass to visit Acadia National Park. Entry is free all year, so you can head straight in and explore without buying a pass.",
            () => {
                chat.archive(document.getElementById('startingOptions'));
                chat.reveal('checkChoices', 'choiceTitle');
            },
            event
        );
    });

    sourceForm.addEventListener('submit', event => {
        event.preventDefault();
        const selected = sourceForm.querySelector('input[name="source"]:checked');
        const feedback = document.getElementById('sourceFeedback');
        if (!selected) {
            feedback.textContent = 'Pick an answer first.';
            return;
        }
        if (selected.value !== 'park') {
            feedback.textContent = 'Try again. Look for a source that runs the park and publishes its current rules.';
            return;
        }
        feedback.textContent = 'Good choice. The park service publishes the rules for Acadia.';
        chat.reveal('checkSource', 'sourceTitle');
    });

    const answerForm = document.getElementById('answerForm');
    answerForm.addEventListener('submit', event => {
        event.preventDefault();
        const selected = answerForm.querySelector('input[name="answer"]:checked');
        const feedback = document.getElementById('answerFeedback');
        if (!selected) {
            feedback.textContent = 'Pick an answer first.';
            return;
        }
        if (selected.value !== 'required') {
            feedback.textContent = 'Take another look at “Entrance Passes” on the park service page, or read the note above.';
            return;
        }
        feedback.textContent = 'That matches the park service page.';
        chat.reveal('checkFinish', 'finishTitle');
        saveActivity('module_5');
        if (!followUpsStarted) {
            followUpsStarted = true;
            suggestions.start(followUps.check, false);
        }
    });
}

setupAsking();
setupChecking();
