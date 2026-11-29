import type { Expression, Place } from './dialogue';

// Chapter 1 story scenes. A speaker is a general id, 'you' (the Governor),
// 'narrator', or one of the characters in `storyCharacters`.

export interface StoryLine {
  who: string;
  mood?: Expression;
  text: string;
}

export interface StoryScene {
  place: Place;
  lines: StoryLine[];
}

/** Speakers who are not generals: shown as silhouettes. */
export const storyCharacters: Record<string, { name: string; color: string }> = {
  ashen: { name: 'Ashen Raider', color: '#6a6470' },
  farmer: { name: 'Old Farmer', color: '#8a6a44' },
  prophet: { name: 'The Grey Prophet', color: '#9a9aa4' },
  motherAsh: { name: 'A voice in the ash', color: '#c9c2b6' },
};

const L = (who: string, text: string, mood?: Expression): StoryLine => ({ who, text, ...(mood ? { mood } : {}) });
const N = (text: string): StoryLine => ({ who: 'narrator', text });
const Y = (text: string): StoryLine => ({ who: 'you', text });

export const story: Record<string, StoryScene> = {
  c1m1_before: {
    place: 'palace',
    lines: [
      N('The Heavenly Emperor is dead. His empire has broken into three kingdoms, and the old capital lies in ruins between them.'),
      N('You arrive with a governor’s seal, a letter nobody signed, and no idea where to start.'),
      L('xu_lan', 'You. With the seal. They sent you to govern this?', 'neutral'),
      Y('Is there… anything left to govern?'),
      L('xu_lan', 'A well, three goats and me. Xu Lan, last of the palace guard.', 'neutral'),
      L('xu_lan', 'And that smoke over the east gate is Ashen raiders. Grab a spear, Governor. Or stand behind me.', 'angry'),
    ],
  },
  c1m1_after: {
    place: 'town',
    lines: [
      L('xu_lan', 'Not bad. For a governor.', 'happy'),
      L('xu_lan', 'They will be back, and next time with more. We need to see them coming.', 'neutral'),
      L('xu_lan', 'Build a Watchtower on the ruins. I scavenged some timber. It is mostly door.', 'neutral'),
      N('Tap an empty plot in Heartstead and build the Watchtower. It opens the next mission.'),
    ],
  },
  c1m2_before: {
    place: 'wall',
    lines: [
      L('xu_lan', 'Good tower. Creaks a bit. So do I.', 'happy'),
      L('xu_lan', 'Look. Torches on the hills. Two groups, moving apart.', 'neutral'),
      Y('Scouts?'),
      L('xu_lan', 'Scouts first. Then whoever the scouts report to. Tonight we find out how many.', 'angry'),
    ],
  },
  c1m2_after: {
    place: 'town',
    lines: [
      L('xu_lan', 'We held. Barely. Militia and stubbornness will not last another month.', 'sad'),
      L('xu_lan', 'There is an old banner in the tower chest. The Banner of Heartstead.', 'neutral'),
      L('xu_lan', 'This city belongs to no kingdom. Raise that banner, and generals from all three will come. Some for glory. Some for food.', 'neutral'),
      N('You received Banner Seals. Open Banner from Heartstead and raise it.'),
    ],
  },
  c1m3_before: {
    place: 'town',
    lines: [
      L('xu_lan', 'So. The Banner has been answered. Generals, in Heartstead. I never thought I would see it again.', 'happy'),
      L('xu_lan', 'Introductions later. The Ashen saw the banner too, and they did not like it.', 'angry'),
      N('Set your team in Formation before you set out. Generals side by side whose Phases feed each other fight harder.'),
    ],
  },
  c1m3_after: {
    place: 'town',
    lines: [
      N('Among the fallen raiders, one is still breathing. She is young, and very thin.'),
      L('ashen', 'Go on, then. The kingdoms ate while we starved. Mother Ash says it is our turn.'),
      Y('Nobody here is going to hurt you.'),
      L('ashen', '…Then you are a fool. Or something new.'),
      L('xu_lan', 'Give her rice and let her go. Let her tell her friends what Heartstead is.', 'neutral'),
    ],
  },
  c1m4_before: {
    place: 'town',
    lines: [
      L('xu_lan', 'No merchants for four days. The roads into Heartstead are burning, one after another.', 'angry'),
      L('xu_lan', 'Somebody wants this city hungry. Let us go and ask them why.', 'neutral'),
    ],
  },
  c1m4_after: {
    place: 'town',
    lines: [
      N('In the raiders’ camp you find orders written on grey cloth, in a careful, beautiful hand.'),
      N('“Burn the roads. Starve the heart. Do not harm the farmers.” It is signed with a single ash-grey thumbprint.'),
      L('xu_lan', 'Raiders do not write like that. Somebody educated is leading them.', 'neutral'),
    ],
  },
  c1m5_before: {
    place: 'riverside',
    lines: [
      L('xu_lan', 'The southern terraces are on fire. The farmers will not leave without their seed rice.', 'sad'),
      Y('Then we bring the seed out with them.'),
      L('xu_lan', 'Three waves of raiders between us and the fields. Of course.', 'neutral'),
    ],
  },
  c1m5_after: {
    place: 'riverside',
    lines: [
      L('farmer', 'Thank you, Governor. The seed is safe. Half the village is not.'),
      L('farmer', 'My son joined the Ashen last winter. He wanted bread. The kingdoms had none for us.'),
      L('farmer', 'Tell me which side gives bread, and I will tell you which side is right.'),
      Y('…Heartstead will give bread.'),
      L('farmer', 'Then I hope you live long, Governor.'),
    ],
  },
  c1m6_before: {
    place: 'town',
    lines: [
      N('A procession in jade green arrives at the gate, very straight and very punctual.'),
      L('qian_morong', 'Qian Morong, Chancellor of the Jade Kingdom. I am here to determine whether Heartstead is a city or a campfire.', 'neutral'),
      L('qian_morong', 'My honour guard will test your defences. Please try not to embarrass yourself.', 'neutral'),
    ],
  },
  c1m6_after: {
    place: 'town',
    lines: [
      L('qian_morong', 'Adequate.', 'neutral'),
      L('qian_morong', 'I will report to the Jade court that Heartstead is a city. A small one. With remarkable goats.', 'happy'),
      L('qian_morong', 'Should you ever need someone who can count, you know where the Jade Kingdom is.', 'neutral'),
    ],
  },
  c1m7_before: {
    place: 'riverside',
    lines: [
      L('ning_yanbo', 'Ha! So this is the famous Heartstead! Your river is tiny! I love it!', 'happy'),
      L('meng_qiao', 'Ning Yanbo, Admiral, very loud. I am Meng Qiao. The River Kingdom would like its barges back.', 'neutral'),
      L('meng_qiao', 'Pirates in Ashen colours are blocking the river. Bad for trade. Bad for everyone.', 'angry'),
    ],
  },
  c1m7_after: {
    place: 'riverside',
    lines: [
      L('ning_yanbo', 'Ha! Did you see that captain swim? Like a brick! A brick with opinions!', 'happy'),
      L('meng_qiao', 'The barges are moving again. Trade will reach Heartstead, Governor. I have a few ideas about that.', 'happy'),
      L('meng_qiao', 'Those pirates were paid in good river silver, though. Someone is funding the Ashen.', 'neutral'),
    ],
  },
  c1m8_before: {
    place: 'town',
    lines: [
      N('A column of refugees comes down the western road. At its head walks a woman with a shield, and no crown.'),
      L('rong_anyi', 'Rong Anyi, of the Mountain Kingdom. These people have nowhere else to go.', 'neutral'),
      L('shen_tiehua', 'And the Ashen are right behind us! Finally, something to hit!', 'happy'),
      L('tie_wuya', 'I rode ahead to scout. Two war bands. Do not ask why a Jade rider is helping Mountain folk. Long story.', 'neutral'),
    ],
  },
  c1m8_after: {
    place: 'plumTree',
    lines: [
      L('rong_anyi', 'In the Mountain Kingdom, a Jade rider could never stand with us. In the Jade Kingdom, the same.', 'neutral'),
      L('rong_anyi', 'But this is Heartstead. Here, we may choose our own sisters.', 'happy'),
      L('shen_tiehua', 'I choose both of you! Can we hit something now?', 'happy'),
      L('tie_wuya', '…Fine. Under this tree, then. Before I change my mind.', 'neutral'),
      N('Sworn Oath: Beneath the Plum Blossom. When Rong Anyi, Shen Tiehua and Tie Wuya are in the same team, they gain +15% Attack and share a joint Stratagem.'),
    ],
  },
  c1m9_before: {
    place: 'town',
    lines: [
      N('At dawn, the hills are grey with banners. A tall figure walks ahead of them, unarmed.'),
      L('prophet', 'Little governor. The Mother sees you. She is curious.'),
      L('prophet', 'She asks: do you know whose chair you sit in? No? Then we will show you what it costs.'),
      L('xu_lan', 'Everyone to the walls. This is the big one.', 'angry'),
    ],
  },
  c1m9_after: {
    place: 'town',
    lines: [
      L('prophet', 'You won a battle, little governor. How nice.'),
      L('prophet', 'The Mother is not fighting a battle.'),
      N('The prophet does not fall. He crumbles, like a figure made of ash, and the wind takes him toward the palace.'),
      L('xu_lan', '…I did not like that. Not one bit.', 'sad'),
    ],
  },
  c1m10_before: {
    place: 'palace',
    lines: [
      L('xu_lan', 'The palace. Of course they make their last stand where it all ended.', 'sad'),
      L('xu_lan', 'I have not walked these steps since the night it burned. Stay close, Governor.', 'neutral'),
    ],
  },
  c1m10_after: {
    place: 'palace',
    lines: [
      N('The last raiders flee. And then, from a clear blue sky, ash begins to fall.'),
      N('It does not burn. It settles on the palace steps, grain by grain, into a shape everyone in the empire knows: the seal of the Heavenly Emperor.'),
      L('motherAsh', 'You sit in his chair, little governor. I knew him. I buried him.'),
      L('motherAsh', 'Ask your kingdoms why the Emperor died hungry. Then come and find me.'),
      L('xu_lan', 'That voice… I have heard it before. In the palace. The night it burned.', 'sad'),
      N('End of Chapter 1: Ashes at the Gate.'),
    ],
  },
};
