// Town chats, building proposals and Bond scenes (Bond 3, 6, 10).
// 'her' is the general herself, 'you' is the Governor.

/** Facial expression for a line (matches the portrait expressions). */
export type Expression = 'neutral' | 'happy' | 'angry' | 'sad';

export type Place = 'town' | 'wall' | 'riverside' | 'night' | 'palace' | 'plumTree';

export interface Line {
  who: 'her' | 'you';
  mood?: Expression;
  text: string;
}

export interface Scene {
  place: Place;
  lines: Line[];
}

export interface GeneralDialogue {
  chats: string[];
  proposal: string;
  scenes: Record<3 | 6 | 10, Scene>;
}

const her = (mood: Expression, text: string): Line => ({ who: 'her', mood, text });
const you = (text: string): Line => ({ who: 'you', text });

export const dialogue: Record<string, GeneralDialogue> = {
  xu_lan: {
    chats: [
      "Walls are holding. Mostly. Don't lean on the east one.",
      'I counted the night watch again. Still just me and a goat. The goat is more alert.',
      'You eat yet, Governor? Soldiers fight on rice, not speeches.',
      "Twenty years I guarded the Emperor's gate. Now I guard a gate with no Emperor. Funny world.",
      'If the Ashen come at dawn again, I want the sun at our backs. Remind me to move the archers.',
      "Don't look at me like that. My knees creak. My sword doesn't.",
      'The children have started saluting me. I told them to stop. They saluted harder.',
      "Rest when you can. I'll wake you if anything burns.",
    ],
    proposal:
      "Governor. Shields don't mend themselves, and new recruits flinch at the first blow. Give me a Bulwark Hall and I'll make walls out of people. Here, I've drawn it. Badly.",
    scenes: {
      3: {
        place: 'wall',
        lines: [
          her('neutral', "Can't sleep either?"),
          you('Too quiet. It feels like the city is holding its breath.'),
          her('sad', 'It did that the night the palace burned. Quiet first. Then the bells.'),
          you('You stayed. Everyone else ran.'),
          her('neutral', 'Someone had to lock the gate behind them. Habit.'),
          her('happy', "...And then I forgot to leave. Don't tell anyone."),
        ],
      },
      6: {
        place: 'town',
        lines: [
          her('angry', "Governor! Who gave the recruits permission to call me 'Grandmother Wall'?"),
          you('...Is that a no?'),
          her('neutral', 'It is an absolutely not. ...Though it does have a ring to it.'),
          her('happy', 'Fine. But if they say it during drills, they run laps.'),
          her('neutral', "You've built something here, you know. People laugh again. I'd forgotten the sound."),
        ],
      },
      10: {
        place: 'palace',
        lines: [
          her('neutral', 'I swore an oath once. To a throne. The throne burned.'),
          her('sad', 'I thought that made me nothing. A guard with nothing left to guard.'),
          you('You guard all of us.'),
          her('neutral', 'Mm. So I do.'),
          her('happy', "Then here's a new oath, Governor. As long as I stand, Heartstead stands. Don't make me regret it."),
        ],
      },
    },
  },

  qian_morong: {
    chats: [
      "Your grain ledger has a smudge on line forty. I corrected it. You're welcome.",
      'Law is a wall you build in people’s heads. Cheaper than stone. Harder to repair.',
      'The Jade court thinks I am on a diplomatic visit. I have been visiting for weeks.',
      'The sun was up before you were, Governor. The sun has nothing to govern.',
      'I do not smile. I approve. There is a difference.',
      "Mother Ash's followers keep no records. That is what frightens me most about them.",
      'If a farmer cannot understand a decree, it is not a decree. It is decoration.',
      'Tea. Strong. No honey. Honey is for people who have given up.',
    ],
    proposal:
      'A city without records forgets its promises. I have drafted plans for a Hall of Records: clerks, archives, a seal for every law. Approve it, and Heartstead will never again lose track of what it owes.',
    scenes: {
      3: {
        place: 'town',
        lines: [
          her('neutral', 'Sit. I have a question, and I expect an honest answer.'),
          you('That sounds ominous.'),
          her('neutral', 'Why do you let the refugees in without papers?'),
          you('Because their papers burned with their homes.'),
          her('sad', '...Hm. That is not in any law I wrote.'),
          her('neutral', 'Then I shall write one. Carry on, Governor.'),
        ],
      },
      6: {
        place: 'town',
        lines: [
          her('angry', 'Who moved my inkstone?'),
          you('Bai Lingzhu needed something heavy to hold up her target.'),
          her('angry', 'My inkstone. Is holding up. A target.'),
          her('neutral', '...Did she hit it?'),
          you('Dead centre.'),
          her('happy', 'Then the stone has never been more useful. Tell no one I said that.'),
        ],
      },
      10: {
        place: 'palace',
        lines: [
          her('neutral', 'The Jade court has recalled me. Officially.'),
          you('Will you go?'),
          her('sad', 'I wrote half their laws. I know exactly how little they mean there.'),
          her('neutral', 'Here, a law I write becomes a well, a bridge, a fed child. I find I prefer that.'),
          her('happy', 'I have sent my reply. It was very short. I enjoyed writing it.'),
        ],
      },
    },
  },

  tie_wuya: {
    chats: [
      'Horse says hi. Horse also says your stables are a disgrace.',
      "I rode the river road at dawn. Ashen tracks, three days old. They're watching us.",
      "Don't ask about the cloak. ...Fine. Every feather is a crow I didn't let starve.",
      'Six winters on the North Wall. You learn one thing: the wind always lies about where it’s going.',
      "Shen Tiehua challenged me to a race. I let her win. Don't tell her. Actually, do.",
      'You want speed? I’m speed. You want patience? Ask someone else.',
      "Some nights I still hear the wall bells. Then I remember there's no wall here. Just you lot.",
      "Out of my way, Governor, I'm looking for— oh. You. Never mind.",
    ],
    proposal:
      "Your messengers walk, Governor. Walk! Give me Stables, proper ones with oats and a roof that doesn't leak, and every rider in Heartstead will strike twice as fast. I drew the plan. With a horse on it.",
    scenes: {
      3: {
        place: 'riverside',
        lines: [
          her('neutral', 'You followed me out here? Bold.'),
          you("You've been staring at the north road for an hour."),
          her('sad', 'Habit. The Wall taught me to watch roads. Nobody ever came back down mine.'),
          you('Someone came down this one. You.'),
          her('neutral', '...Hm. Guess I did.'),
          her('happy', "Don't get sentimental. My horse is watching."),
        ],
      },
      6: {
        place: 'town',
        lines: [
          her('angry', 'Someone fed my horse honey cakes.'),
          you('Bai Lingzhu.'),
          her('angry', "Now he won't eat oats. He looks at me like I'm the problem."),
          her('happy', "...She's banned from the stables. Until tomorrow. He misses her."),
        ],
      },
      10: {
        place: 'plumTree',
        lines: [
          her('neutral', 'Rong Anyi asked me to swear an oath. Under the plum tree. With Shen Tiehua.'),
          you('And?'),
          her('sad', "I don't do oaths. Oaths are how they kept me on that wall."),
          her('neutral', "But she said it isn't a chain. It's a promise to come back."),
          her('happy', "So I said yes. Don't make a speech about it, Governor. Please."),
        ],
      },
    },
  },

  bai_lingzhu: {
    chats: [
      "This one's called Lucky! And this one's Also Lucky. I ran out of names.",
      "I hit a sparrow at two hundred paces! ...By accident. It's fine! It flew off. Angrily.",
      'Can I teach the kids to shoot? Small bows! Blunt arrows! Mostly blunt!',
      'The Jade officers said I was too small for the army. So I stood on a barrel. Problem solved!',
      "Meng Qiao sold me a magic quiver. I think it's just a quiver. I like it anyway.",
      "When I'm scared, I count my bolts. Four hundred and ninety-eight. It helps.",
      "Qian Morong says I'm 'excessively cheerful.' I said thank you. She sighed.",
      "Governor! Governor! Watch this— oh no. Okay, don't watch this.",
    ],
    proposal:
      "Governor! What if everyone in Heartstead could shoot? Then we'd need fewer walls! I designed an Archery Range. The targets have faces on them. Not real faces. Mostly.",
    scenes: {
      3: {
        place: 'town',
        lines: [
          her('happy', 'Look! I painted your face on a target!'),
          you('...Why my face?'),
          her('neutral', "So everyone tries really hard not to hit it! It's training!"),
          you("That's not how training works."),
          her('sad', 'Oh. Should I paint Mother Ash instead?'),
          her('angry', "Yes. That's better. I'm good at being angry at her."),
        ],
      },
      6: {
        place: 'night',
        lines: [
          her('sad', 'Governor? Are the Ashen bad people?'),
          you('Some of them were farmers. They were hungry, and nobody helped.'),
          her('sad', 'I was hungry once. Before the army.'),
          her('neutral', "Then I'll shoot their banners, not them. If I can. I'm very accurate."),
          her('happy', "That's a promise. Bolt one hundred is now called Promise."),
        ],
      },
      10: {
        place: 'town',
        lines: [
          her('happy', "I made you something! A bolt! It's not sharp. It's for luck."),
          you('Lucky number four hundred and ninety-nine?'),
          her('happy', "Nope! It's number one. The first one. My father made it before he left."),
          her('sad', "I never shoot it. I don't want to lose it."),
          her('neutral', "So you keep it. Then it's safe, and I always know where it is."),
        ],
      },
    },
  },

  ning_yanbo: {
    chats: [
      "Ha! Your river is so small I could jump it! Don't make me prove it. I'll do it.",
      "Sailors need three things: wind, rice wine and someone to shout at. I'm the shouting.",
      'I lost a ship once. I still pour her a cup every new moon.',
      "The River Kingdom thinks I'm on leave. I am. Leave from boredom.",
      'Fei Xiaolan plans like the tide. I fight like a wave. Together? Flooding. Wonderful.',
      'Is the food here always this good, or am I just hungry from laughing?',
      "Never trust calm water, Governor. That's when the rocks are closest.",
      'Come drink with me tonight! No? Coward! Tomorrow, then.',
    ],
    proposal:
      "Governor! A city on a river with no harbour is a crime against boats! I've drawn up a River Harbour: piers, nets, a tavern for sailors. Mostly the tavern. Build it, and every Water general will fight like a storm.",
    scenes: {
      3: {
        place: 'riverside',
        lines: [
          her('happy', 'Ha! There you are! Sit, sit. Ever caught a fish with your bare hands?'),
          you('...No.'),
          her('neutral', "Neither have I. Let's both fail together. It's good for the soul."),
          her('happy', 'See? Wet, useless and laughing. Best day this month.'),
        ],
      },
      6: {
        place: 'night',
        lines: [
          her('sad', 'Every new moon I pour a cup for the Silver Heron. My first ship.'),
          you('What happened to her?'),
          her('sad', 'A storm. I gave the order to sail. Thirty sailors.'),
          her('neutral', "Now I listen to the sky before I listen to my pride. That's the lesson. It cost too much."),
          her('neutral', '...Pour a cup with me?'),
        ],
      },
      10: {
        place: 'riverside',
        lines: [
          her('happy', "Governor! I've decided. When this war ends, I'm building a fleet here."),
          you('On a river you can jump over?'),
          her('happy', 'Small boats! Many! Very fast! A thousand sails can be tiny sails.'),
          her('neutral', 'Heartstead feels like a harbour. Not for ships. For people like me.'),
        ],
      },
    },
  },

  fei_xiaolan: {
    chats: [
      'Every battle is a play, Governor. I simply make sure the enemy has the wrong script.',
      'Do you like my fan? It has burned three armies and one very rude poet.',
      'East wind tomorrow. I can feel it. Prepare to be impressed.',
      "Ning Yanbo calls my plans 'too clever.' I call her charges 'too loud.' We get along splendidly.",
      'A good stratagem is like a good joke. Timing is everything, and someone gets burned.',
      "Mother Ash plans well. Annoyingly well. I'd love to meet her. Over a map. From a distance.",
      'Tea first, war second. Civilisation depends on that order.',
      'You look tired. Shall I write you a play about sleeping? Act one: you sleep.',
    ],
    proposal:
      'A strategist needs somewhere to think, Governor, preferably with tea and a dramatic view. Behold: the Wind Pavilion. Every strategist in Heartstead will sharpen her mind there. It also has curtains. Dramatic ones.',
    scenes: {
      3: {
        place: 'town',
        lines: [
          her('happy', 'Governor, a test. Three roads, two armies, one bridge. Where do you strike?'),
          you('...The bridge?'),
          her('neutral', "Everyone says the bridge. That's why I always burn it first."),
          her('happy', "Don't sulk. You'd be a terrible strategist. That's why you have me."),
        ],
      },
      6: {
        place: 'night',
        lines: [
          her('sad', "Do you know why I plan everything? Because once, I didn't."),
          you('What happened?'),
          her('sad', 'My village. Bandits. I was twelve and I had no plan.'),
          her('neutral', "Now I have a plan for everything. Even for this conversation. It's going badly."),
          her('happy', '...Thank you for listening. That was not in the script.'),
        ],
      },
      10: {
        place: 'palace',
        lines: [
          her('neutral', "I've written a play about Heartstead."),
          you('Am I in it?'),
          her('happy', "You're the hero! Clumsy, kind, constantly surprised."),
          you("That's not very flattering."),
          her('neutral', "It's accurate. And heroes in my plays always survive the final act. I made sure of it."),
        ],
      },
    },
  },

  meng_qiao: {
    chats: [
      'Rice is up two coppers in the south. Iron is down. Smile, Governor, the numbers love you.',
      'Every bridge I own pays toll. Every friend I have pays nothing. Guess which I value more.',
      'Bai Lingzhu bought a magic quiver from me. It is magic. It makes her happy.',
      "My abacus has never been wrong. My heart has. Twice. Don't ask.",
      'Gold is just trust you can hold. Spend it on people, and it comes back with interest.',
      "The Ashen burn markets. You can't trade with fire. I've tried.",
      'Honey cakes, Governor? I bought a cartload. Investment.',
      "I'm counting your treasury. Don't worry. I'm counting it upward.",
    ],
    proposal:
      "Rice feeds soldiers. Gold feeds everything else. Give me a square, three weeks and this blueprint, and Heartstead will have a Marketplace that pays for its own walls. I've done the sums. Twice.",
    scenes: {
      3: {
        place: 'town',
        lines: [
          her('happy', 'Governor! A gift. For you. No charge.'),
          you('Meng Qiao, giving something away for free?'),
          her('neutral', "I said no charge. I didn't say free. You owe me one honest conversation."),
          you('Deal.'),
          her('happy', "Excellent. Best trade I've made all week."),
        ],
      },
      6: {
        place: 'night',
        lines: [
          her('sad', "My mother sold vegetables at a bridge that wasn't there any more after the flood."),
          you('Is that why you build bridges?'),
          her('neutral', "I build bridges so nobody's mother has to wade. And I charge toll so I can build more."),
          her('happy', 'Merchants have hearts, Governor. We just keep them in a strongbox.'),
        ],
      },
      10: {
        place: 'town',
        lines: [
          her('neutral', 'I closed my accounts in the River Kingdom today.'),
          you('All of them?'),
          her('happy', "All but one. The one I keep here. It isn't gold. It's you lot."),
          her('neutral', "Don't look so shocked. It's the best investment I've ever made."),
        ],
      },
    },
  },

  rong_anyi: {
    chats: [
      'The refugees from the west arrived safely. Thank you for opening the gate.',
      'They call me queen. I was the headwoman of forty families. I still think of it that way.',
      'Shen Tiehua is training again. Please make sure she eats. She forgets.',
      'A shield is not for hiding. It is for standing where others cannot.',
      'Mother Ash speaks for the hungry. I wish she did not also speak with fire.',
      "I planted a plum tree by the well. It will flower in spring. Promise me you'll see it.",
      'I remember the name of every soldier who stood with me. It is the least I owe them.',
      'Rest, Governor. A tired leader makes cruel choices. I have seen it.',
    ],
    proposal:
      'No one should go hungry in a city that calls itself a heart. I have plans for a Granary Shrine: grain for all, and a small shrine so people remember why we share. Build it, and every Wood general will stand stronger.',
    scenes: {
      3: {
        place: 'town',
        lines: [
          her('neutral', 'Will you walk with me? The market is busy today.'),
          you('Of course.'),
          her('happy', 'Look at them. Jade, River and Mountain folk, haggling over the same cabbage.'),
          her('neutral', "Three kingdoms couldn't do this. One small city can. That's worth protecting."),
        ],
      },
      6: {
        place: 'night',
        lines: [
          her('sad', 'They offered me the Mountain throne again. A crown of bronze.'),
          you('And you refused.'),
          her('sad', 'A crown makes you stand above people. I would rather stand beside them.'),
          her('neutral', 'But sometimes I wonder if refusing was cowardice wearing the mask of virtue.'),
          you("You're standing here. That isn't cowardice."),
          her('happy', '...Thank you. I needed someone to say it.'),
        ],
      },
      10: {
        place: 'plumTree',
        lines: [
          her('happy', 'The plum tree flowered. You kept your promise.'),
          you('You made me promise twice.'),
          her('neutral', 'Shen Tiehua, Tie Wuya and I swore an oath beneath it. Sisters, from today.'),
          her('neutral', 'But an oath needs a witness. Someone we trust to remember it.'),
          her('happy', 'Will you be that witness, Governor?'),
        ],
      },
    },
  },

  shen_tiehua: {
    chats: [
      'Governor! Spar with me! No? Coward! Tomorrow, then!',
      'I hit a training post so hard it fell over. Then I hit it again for falling over.',
      "Rong Anyi says I should 'think before I charge.' I did think. I thought 'charge.'",
      'Tie Wuya says I lost the race. Lies. Her horse cheated.',
      "Paperwork is the true enemy. I'd rather fight a hundred Ashen than fill in one form.",
      'My scarf? My mother’s. She was a blacksmith. She hit things too. Runs in the family.',
      "When I'm hurt, I hit harder. Fei Xiaolan says that's 'not a strategy.' It works, though!",
      'I ate four bowls of rice. Five. Okay, six. Training is hungry work!',
    ],
    proposal:
      'Your recruits are soft, Governor. I can fix soft. Give me a yard, a lot of sand and this: a Training Ground! I drew it myself. The squiggles are training posts. The big squiggle is me.',
    scenes: {
      3: {
        place: 'town',
        lines: [
          her('angry', 'Governor! Someone ate my honey cakes!'),
          you("...Bai Lingzhu fed them to Tie Wuya's horse."),
          her('angry', 'The HORSE?'),
          her('happy', "Ha! Ha ha! Okay. That's funny. I'll let it go. I'll go hit something else."),
        ],
      },
      6: {
        place: 'night',
        lines: [
          her('sad', 'Do you ever lose people? I mean really lose them.'),
          you('Yes.'),
          her('sad', "My squad, in the Mountain passes. I charged ahead. They followed. I came back. They didn't."),
          her('neutral', "That's why I fight in front. So nobody has to follow me into anything I wouldn't walk out of."),
          her('happy', "...Don't tell Rong Anyi I said something sensible. She'll get ideas."),
        ],
      },
      10: {
        place: 'plumTree',
        lines: [
          her('happy', 'Governor! I wrote a poem!'),
          you('You what?'),
          her('neutral', 'For the oath. Under the plum tree. Fei Xiaolan helped. A lot. Mostly she wrote it.'),
          her('happy', "It goes: 'Three blades, one blossom, nobody stands alone.' Then I hit the tree. By accident. It's fine."),
        ],
      },
    },
  },
};
