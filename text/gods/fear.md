# The Looming's words (WEBSITE.md, *The Gods*). Its gift line, its blessing's and curse's lines and the Night Raid's card
# are the game's own, shown as the game shows them. Every line here is shown to the author before it is kept (WS9).

## blessing
hero.courage: They run away later and take on more dangerous quests.{{is:rises}}
quest.night_raid: Sending one is free. Heroes can join with as little as {{health}} {{low:figure.health}}, and they heal while the party gathers.{{is:raid_costs_nothing}}{{is:raid_takes_the_hurt}}{{is:raid_mends}}

## curse
hero.courage: They run away sooner and refuse dangerous quests.{{is:falls}}
lair.brood_extra: Enemy lairs hold {{amount}} more monster and send {{amount}} more on each raid.{{is:rises}}{{is:by_one}}
spawn.lair_interval: Lairs replace fallen monsters in {{size}} less time.{{is:falls}}
warband.interval + warband.night_interval: Enemy lairs raid {{first.more_often}} more often. At night, they raid {{second.times}} as often as by day.{{is:first.falls}}{{is:second.falls}}

## general
- Heroes are less brave: they flee sooner and turn down dangerous quests. → left out: hero.courage
- Enemy lairs hold more monsters and raid more often. They raid most of all at night. → left out: lair.brood_extra spawn.lair_interval warband.interval warband.night_interval

## unsaid
warband.dark_wait: A raid called late in the day is held back so that it arrives after dark. The page leaves it out because it is the machinery and not the effect (G2's rule 13).
