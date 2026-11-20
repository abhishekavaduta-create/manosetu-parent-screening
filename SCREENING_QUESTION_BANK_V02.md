# ManoSetu Screening Question Bank Specification (V02)

**Version:** 2.0.0  
**Product:** ManoSetu Parent-Facing Developmental Observation & Professional Review System  
**Architecture:** React 18 + TypeScript + Tailwind CSS  
**Total Questions:** 100 Core Domain Questions (10 Domains × 10 Questions) + 1 Universal Developmental Safety Gate = **101 Questions Total**

---

## 1. Product Purpose & Clinical Design Principles

ManoSetu's screening experience is a **parent-facing developmental observation and professional-review intake workflow**.

### What It Is:
- A structured tool collecting everyday, observable behaviors from parents/caregivers.
- An organized, unweighted intake brief for licensed multidisciplinary professionals (developmental pediatricians, speech-language pathologists, occupational therapists, clinical psychologists).
- A bridge connecting parent observations to relevant educational parenting modules (*ManoSetu Courses C01–C08*).

### What It Is NOT:
- **NOT** an automated diagnostic engine.
- **NOT** a clinical scoring or algorithmically categorized risk test (no red/yellow/green diagnostic risk scores).
- **NOT** a treatment recommendation or medical advice engine.
- **NOT** a substitute for licensed clinical evaluations.

---

## 2. Course Mapping Framework

Each question maps directly to educational parenting courses to provide targeted parent education:

| Course ID | Course Name | Domain Focus |
| :--- | :--- | :--- |
| **C01** | Child Development Basics | Milestones, foundational growth, multi-domain development |
| **C02** | Understanding Autism | Joint attention, social reciprocity, repetitive behaviors |
| **C03** | ADHD Parent Training | Attention, impulsivity, executive functioning, waiting |
| **C04** | Speech & Language Development | Expressive language, receptive language, communication |
| **C05** | Occupational Therapy at Home | Gross motor, fine motor, sensory processing, feeding ADLs |
| **C06** | Managing Challenging Behaviors | Emotional regulation, tantrums, co-regulation, transitions |
| **C07** | Learning Differences / School Readiness | Pre-writing, symbolic concepts, task following |
| **C08** | School Readiness & Inclusion | Peer play, group settings, cooperative routines |

---

## 3. Universal Developmental Safety Gate

| Field | Specification |
| :--- | :--- |
| **Question ID** | `safety_skill_loss` |
| **Target Area** | Universal Developmental Safety Gate |
| **Parent-Facing Text** | *Has your Champion lost a skill they previously used regularly, such as words, gestures, movement, play, or social interaction?* |
| **Helper Text** | Think about whether your Champion used to do something consistently in the past (such as using multiple words, pointing, walking, or engaging in games) that they no longer do. |
| **Age Band** | 0–72+ months (Universal) |
| **Options** | 1. No, skills continue to grow or stay steady<br>2. Not sure / might have paused<br>3. Yes, noticed a loss of a previously established skill |
| **Conditional Follow-up** | If Yes / Unsure: Multi-select areas affected (`words_speech`, `gestures_pointing`, `social_connection`, `play_skills`, `movement_balance`, `hand_use`). |
| **Everyday Behavior** | Caregiver observation of any noticeable regression or loss of previously established milestones. |
| **Professional Utility** | High-priority clinical flag for multidisciplinary evaluation (neurological, metabolic, or developmental regression). |
| **Safety Action** | Flagged in Therapist Brief: *"Parent reported possible loss of a previously established skill — professional review required."* |
| **Course Mapping** | C01, C02, C04, C05 |

---

## 4. Domain 1: Talking & Communication (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `comm_q1` | **Communicating Wants & Needs**<br>When your Champion wants something, how do they usually let you know? | 0–72+ m | Expressing desires via bodily, gestural, vocal, or verbal means. | Determines intentionality level and communication staging. | C01, C04 |
| `comm_q2` | **Gestures & Non-Verbal Communication**<br>Does your Champion use gestures (such as pointing with an index finger, waving, or showing objects)? | 9–72+ m | Non-verbal communicative gestures (pointing, waving, nodding). | Assesses pre-linguistic symbolic foundation and gestural repertoire. | C01, C02, C04 |
| `comm_q3` | **Vocal Turn-Taking**<br>When you talk or make playful sounds, does your Champion participate in back-and-forth vocal turn-taking? | 6–72+ m | Conversational rhythms, vocal pauses, and vocal imitation. | Evaluates early pragmatic rhythm and communicative reciprocity. | C01, C04 |
| `comm_q4` | **Meaningful Word Use**<br>Does your Champion use meaningful words that have consistent meaning in everyday life? | 12–72+ m | Spoken word approximations consistently linked to specific referents. | Tracks expressive vocabulary emergence without phonological penalties. | C01, C04 |
| `comm_q5` | **Combining Words & Phrases**<br>Does your Champion combine two or more words together to express an idea? | 18–72+ m | Spontaneous multi-word combinations (agent+action, action+object). | Differentiates single-word stage from generative phrase syntax. | C04, C07 |
| `comm_q6` | **Spontaneous Naming & Labelling**<br>When looking around or seeing everyday items, does your Champion spontaneously name familiar people, animals, or objects? | 12–72+ m | Referential naming of objects/people in the environment. | Assesses declarative vocabulary and spontaneous semantic retrieval. | C01, C04 |
| `comm_q7` | **Social Communication & Commenting**<br>Does your Champion use communication to share moments and comments (rather than only when requesting items)? | 12–72+ m | Communicating for social connection vs instrumental requests. | Distinguishes imperative requesting from declarative social sharing. | C02, C04 |
| `comm_q8` | **Spontaneous vs Prompted Communication**<br>How does your Champion usually initiate communication: spontaneously on their own, or mainly after you prompt them? | 12–72+ m | Independence of communicative initiation vs prompt dependency. | Evaluates communication spontaneity, echolalia, and prompting needs. | C02, C04 |
| `comm_q9` | **Generalization of Communication**<br>How easily does your Champion communicate across different everyday situations (at home vs with relatives/outdoors)? | 18–72+ m | Communication across caregivers, settings, and social contexts. | Identifies situational variability and communication confidence. | C04, C07, C08 |
| `comm_q10` | **Communication Trajectory & Changes**<br>Have you noticed steady growth, plateaus, or recent changes in how your Champion uses sounds or words? | 0–72+ m | Caregiver perception of communication developmental trajectory. | Captures developmental momentum, plateaus, or regression flags. | C01, C04 |

---

## 5. Domain 2: Understanding Language (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `und_q1` | **Response to Name**<br>When you call your Champion's name in a normal speaking voice, how do they usually respond? | 6–72+ m | Orienting to auditory social stimuli without visual/physical prompts. | Assesses auditory social orientation and name discrimination. | C01, C02, C04 |
| `und_q2` | **Receptive Object Vocabulary**<br>Does your Champion understand the names of everyday objects without you pointing to them? | 9–72+ m | Comprehension of common nouns without visual pointing cues. | Evaluates receptive semantic lexicon independent of visual support. | C01, C04 |
| `und_q3` | **Following Simple Spoken Directions**<br>When you give a simple one-step direction, how do they usually respond? | 12–72+ m | Executing single-clause spoken action directives in context. | Evaluates basic receptive language processing and action-verb understanding. | C01, C04, C06 |
| `und_q4` | **Auditory-Only Instruction Comprehension**<br>Can your Champion follow directions using only your spoken words, without needing pointing or visual clues? | 18–72+ m | Auditory-verbal processing without reliance on visual scaffolding. | Distinguishes auditory comprehension from situational guessing. | C04, C07 |
| `und_q5` | **Identifying Familiar People**<br>When you ask "Where is Mama / Papa / sibling?", how does your Champion respond? | 9–72+ m | Associating family names with persons and shifting gaze/body. | Assesses person-word association, social referencing, and social orientation. | C01, C02, C04 |
| `und_q6` | **Identifying Objects in Books & Room**<br>When looking at picture books or objects in the room, can your Champion identify items you name? | 12–72+ m | Identifying 2D picture representations and 3D objects on request. | Evaluates 2D-to-3D symbolic representation and receptive categorization. | C01, C04, C07 |
| `und_q7` | **Understanding Routine Phrases**<br>Does your Champion understand routine everyday phrases (such as "time to eat", "let's go out")? | 9–72+ m | Anticipating and responding to predictable daily verbal routines. | Measures contextual language comprehension embedded in home routines. | C01, C04, C06 |
| `und_q8` | **Responding to Simple Questions**<br>How does your Champion respond to simple spoken questions like "Are you hungry?" or "Where is your shoe?"? | 18–72+ m | Processing interrogatives (yes/no, wh- questions) with appropriate reply. | Evaluates comprehension of question forms and conversational pragmatics. | C04, C07 |
| `und_q9` | **Two-Step Complex Directions**<br>Can your Champion follow two-step directions without reminders? | 24–72+ m | Holding two sequential verbal instructions in working memory. | Assesses auditory working memory and multi-stage execution. | C04, C07, C08 |
| `und_q10` | **Auditory Consistency & Environmental Impact**<br>How consistent is your Champion's understanding of spoken words across quiet vs noisy settings? | 12–72+ m | Consistency of comprehension across varied acoustic environments. | Identifies figure-ground auditory processing and sensory distraction. | C03, C04, C05 |

---

## 6. Domain 3: Social Interaction (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `soc_q1` | **Social Initiation**<br>Does your Champion actively initiate social interaction or invite you to connect during everyday moments? | 6–72+ m | Spontaneously initiating social contact with familiar caregivers. | Assesses active social motivation vs passive compliance. | C01, C02 |
| `soc_q2` | **Shared Enjoyment & Affect**<br>When enjoying a fun activity or funny moment, does your Champion look at you or smile to share the enjoyment? | 6–72+ m | Gaze shifting and reciprocal affective sharing during fun events. | Core indicator of triadic joint attention and affective reciprocity. | C01, C02 |
| `soc_q3` | **Responding to Familiar People / Greeting**<br>How does your Champion react when a familiar family member enters the room or returns home? | 6–72+ m | Discriminative recognition and emotional reaction to caregiver arrival. | Evaluates attachment behaviors, social discrimination, and greeting. | C01, C02 |
| `soc_q4` | **Reciprocal Back-and-Forth Play**<br>Does your Champion engage in back-and-forth social interactions (peek-a-boo, tickle games)? | 6–72+ m | Reciprocal social routines where actions and anticipation are shared. | Assesses socio-communicative reciprocity and relational rhythm. | C01, C02 |
| `soc_q5` | **Showing Objects to Share Interest**<br>When holding something interesting, do they bring it over to show you (without asking for help)? | 9–72+ m | Spontaneous showing of objects solely for shared interest. | Differentiates instrumental showing (needs help) from declarative showing. | C01, C02 |
| `soc_q6` | **Pointing for Joint Attention**<br>When spotting something interesting in the distance, do they point to share it with you? | 12–72+ m | Distal pointing coordinated with eye gaze to direct adult attention. | Pivotal milestone in human social cognition (declarative joint attention). | C01, C02, C04 |
| `soc_q7` | **Attention-Seeking Strategies**<br>When your Champion wants your attention, how do they usually get you to notice them? | 12–72+ m | Methods used to recruit adult social attention. | Assesses adaptive vs maladaptive attention-recruiting mechanisms. | C02, C03, C06 |
| `soc_q8` | **Social Imitation**<br>Does your Champion copy social gestures or facial expressions (clapping, blowing kisses, smiling back)? | 6–72+ m | Imitating communicative motor actions and expressions. | Evaluates motor resonance, imitation, and social learning capacity. | C01, C02, C04 |
| `soc_q9` | **Peer Interaction & Social Play**<br>How does your Champion usually behave when around other children? | 12–72+ m | Peer social engagement (solitary, onlooker, parallel, cooperative). | Assesses peer interest and social play developmental stage. | C01, C02, C08 |
| `soc_q10` | **Social Engagement Duration & Stamina**<br>How long can your Champion stay comfortably engaged in a shared social interaction? | 9–72+ m | Sustaining shared social engagement with a responsive adult partner. | Evaluates social attention span and joint engagement endurance. | C01, C02, C03 |

---

## 7. Domain 4: Play & Imagination (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `play_q1` | **Object & Toy Exploration**<br>How does your Champion typically explore new toys or everyday objects they haven't seen before? | 6–72+ m | Multi-sensory and functional exploration strategies on novel objects. | Assesses perceptual exploratory schemes and cognitive stage. | C01, C05 |
| `play_q2` | **Functional Use of Toys**<br>Does your Champion use common toys for their intended functional purpose? | 12–72+ m | Applying conventional functions to representational toys. | Tracks transition from sensorimotor play to relational functional play. | C01, C02, C05 |
| `play_q3` | **Imitative Everyday Play**<br>Does your Champion copy everyday household actions during play (sweeping, wiping, feeding doll)? | 12–72+ m | Imitating domestic routines during unstructured play. | Measures observational learning and socio-dramatic modeling. | C01, C05 |
| `play_q4` | **Interactive Back-and-Forth Games**<br>Does your Champion participate in interactive back-and-forth games (rolling ball, stacking blocks)? | 9–72+ m | Reciprocal turn-taking in motor/object games with a partner. | Assesses non-verbal turn-taking and cooperative play foundations. | C01, C02, C05 |
| `play_q5` | **Shared Play with Caregiver**<br>How does your Champion respond when you sit down on the floor to join their play? | 9–72+ m | Receptivity and regulation when an adult joins ongoing play. | Evaluates social tolerance and flexibility in shared play space. | C01, C02, C06 |
| `play_q6` | **Flexible Object Use & Symbolic Substitution**<br>Does your Champion use everyday objects in flexible, creative ways during play? | 24–72+ m | Using non-literal objects symbolically to represent absent items. | Key cognitive indicator of abstract symbolic thinking and flexibility. | C01, C02, C07 |
| `play_q7` | **Pretend & Dramatic Roleplay**<br>Does your Champion engage in pretend play storylines (cooking meals, taking care of dolls)? | 24–72+ m | Enacting sequential imaginative narratives and dramatic roles. | Evaluates narrative competence, Theory of Mind, and play complexity. | C01, C02, C07 |
| `play_q8` | **Turn-Taking in Play**<br>When playing games or using a shared toy, is your Champion developing the ability to wait for a turn? | 24–72+ m | Inhibitory control and patience during turn-taking games. | Measures executive functioning and impulse control in social context. | C03, C06, C08 |
| `play_q9` | **Social Play Dynamics with Peers**<br>How does your Champion interact during open play sessions with other children? | 24–72+ m | Collaborative vs parallel peer play dynamics. | Evaluates peer sociability and cooperative inclusion readiness. | C01, C02, C08 |
| `play_q10` | **Play Flexibility & Trajectory**<br>Have you observed changes in your Champion's play repertoire over recent months? | 12–72+ m | Evolution and flexibility of play routines over time. | Tracks play repertoire growth and presence of restricted play patterns. | C01, C02, C05 |

---

## 8. Domain 5: Movement & Gross Motor (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `mov_q1` | **Sitting & Core Postural Stability**<br>How steady and balanced is your Champion when sitting on the floor or on a chair without support? | 6–72+ m | Trunk control and anti-gravity endurance in unsupported sitting. | Assesses proximal core stability and axial muscle tone. | C01, C05 |
| `mov_q2` | **Static Standing Balance**<br>Can your Champion stand steadily on both feet without needing to hold onto walls or furniture? | 9–72+ m | Maintaining independent bipedal equilibrium without arm support. | Evaluates lower-extremity weight-bearing and vestibular integration. | C01, C05 |
| `mov_q3` | **Walking Gait & Locomotion**<br>How does your Champion walk across flat indoor and outdoor surfaces during daily activities? | 12–72+ m | Independent bipedal locomotion across standard surfaces. | Assesses gait maturation, heel strike, and toe-walking presence. | C01, C05 |
| `mov_q4` | **Running & High-Speed Locomotion**<br>When your Champion runs, how confident and balanced is their movement? | 18–72+ m | Dynamic flight phase in locomotion and deceleration control. | Evaluates motor agility, bilateral leg power, and safety in running. | C01, C05 |
| `mov_q5` | **Dynamic Balance & Single-Leg Stance**<br>How is your Champion's balance when standing on one foot, turning quickly, or stopping? | 24–72+ m | Single-limb balance and rotational equilibrium adjustments. | Measures vestibular processing and cerebellar coordination. | C01, C05 |
| `mov_q6` | **Stairs & Climbing**<br>How does your Champion manage stairs, steps, or playground climbing equipment? | 12–72+ m | Ascending/descending stairs and climbing elevated structures. | Assesses vertical locomotion, reciprocal stepping, and height modulation. | C01, C05 |
| `mov_q7` | **Floor-to-Stand Transition**<br>Can your Champion stand up smoothly from the floor without pushing off furniture? | 12–72+ m | Transitioning from floor sitting to bipedal standing independently. | Assesses pelvic girdle strength and rules out proximal weakness (Gowers). | C01, C05 |
| `mov_q8` | **Obstacle Navigation & Surface Adaptation**<br>How easily does your Champion navigate ground obstacles and uneven terrain? | 18–72+ m | Visual-motor step adjustments over obstacles and uneven ground. | Evaluates visual-proprioceptive integration and motor planning (praxis). | C01, C05 |
| `mov_q9` | **Gross Motor Coordination & Dynamic Play**<br>During active physical play (kicking balls, jumping with two feet, dancing), how coordinated are they? | 24–72+ m | Bilateral motor coordination, jumping with two feet, and ball skills. | Measures motor planning (praxis), bilateral integration, and endurance. | C01, C05 |
| `mov_q10` | **Motor Milestone Trajectory & Motor Safety**<br>Have you noticed unexpected changes in movement, stamina, or motor coordination? | 0–72+ m | Longitudinal stability of motor milestones and muscular stamina. | Essential surveillance for progressive motor weakness, ataxia, or loss. | C01, C05 |

---

## 9. Domain 6: Fine Motor / Hand Use (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `fm_q1` | **Visual-Motor Reaching & Targeting**<br>When your Champion wants an object in front of them, how smoothly do they reach out their arm and hand? | 0–72+ m | Visually guided reaching with arm trajectory and wrist alignment. | Assesses upper extremity motor control and targeting accuracy. | C01, C05 |
| `fm_q2` | **Palmar & Digital Grasping**<br>How does your Champion grasp medium-sized everyday objects (rattle, small ball, block)? | 6–72+ m | Sustained palmar and radial-digital grasp on 3D objects. | Evaluates hand arch development and grasp reflex integration. | C01, C05 |
| `fm_q3` | **Pincer Grasp & Finger Isolation**<br>How does your Champion pick up very small safe items (cereal piece, raisin)? | 9–72+ m | Inferior vs neat pincer grasp (thumb and index finger pads/tips). | Key marker of fine motor dexterity and intrinsic hand strength. | C01, C05 |
| `fm_q4` | **Bilateral Hand Coordination**<br>Does your Champion use both hands together cooperatively (stabilizing + manipulating)? | 9–72+ m | Bimanual coordination and complementary asymmetric hand use. | Evaluates bilateral brain hemisphere communication and bimanual praxis. | C01, C05 |
| `fm_q5` | **In-Hand Manipulation & Dexterity**<br>How does your Champion handle objects requiring finger manipulation (turning knobs, sliding zippers)? | 18–72+ m | Rotating, shifting, and translating objects with fingers and thumb. | Assesses digital dexterity and tool-manipulation readiness. | C01, C05, C07 |
| `fm_q6` | **Page Turning & Container Opening**<br>Can your Champion turn pages in a book or take lids off simple containers? | 12–72+ m | Isolating finger movements to turn pages and remove lids. | Measures graduated force control and fine motor separation. | C01, C05 |
| `fm_q7` | **Tool & Utensil Grip Progression**<br>How does your Champion hold and use everyday tools (spoons, forks, toothbrushes)? | 18–72+ m | Utensil grip progression (palmar to digital pronate to tripod). | Evaluates developmental progression of tool use during daily ADLs. | C01, C05 |
| `fm_q8` | **Pre-Writing & Mark-Making**<br>When given crayons or chalk, does your Champion make marks, scribbles, lines, or shapes? | 15–72+ m | Mark-making, pre-writing strokes (lines, circles), and drawing. | Assesses visual-motor integration and graphomotor readiness. | C01, C05, C07 |
| `fm_q9` | **Block Stacking & Spatial Shape Fitting**<br>Can your Champion stack blocks or fit pieces into simple shape sorters and puzzles? | 12–72+ m | Aligning 3D objects, smooth release control, and rotating shapes. | Evaluates voluntary release control and visual-spatial perception. | C01, C05, C07 |
| `fm_q10` | **Hand Dominance & Hand Health**<br>Have you noticed any exclusive hand preference or changes in how both hands are used? | 0–72+ m | Symmetry of upper-extremity movement and natural hand preference. | Identifies pathological asymmetry (<18m) or loss of hand function. | C01, C05 |

---

## 10. Domain 7: Sensory Responses (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `sens_q1` | **Auditory Sensitivity & Reactivity**<br>How does your Champion react to sudden or loud everyday sounds (blender, vacuum, thunder)? | 0–72+ m | Sensory processing threshold and reactivity to loud sounds. | Differentiates auditory hyper-reactivity from habituation. | C02, C05 |
| `sens_q2` | **Tactile Sensitivity & Grooming**<br>How does your Champion respond to gentle touch (hugs, hand-holding, washing hair, nail trimming)? | 0–72+ m | Tolerance to light touch, deep pressure, and grooming routines. | Assesses tactile defensiveness and grooming aversion. | C02, C05 |
| `sens_q3` | **Clothing & Fabric Tactile Sensitivity**<br>Does your Champion have strong preferences or sensitivities regarding clothing (tags, seams)? | 12–72+ m | Tactile threshold for clothing textures, seams, and tightness. | Evaluates cutaneous tactile processing and clothing accommodation needs. | C02, C05 |
| `sens_q4` | **Vestibular Processing & Motion**<br>How does your Champion respond to movement activities like swings, slides, or spinning? | 6–72+ m | Vestibular processing of linear, angular, and rotational motion. | Distinguishes vestibular seeking from gravitational insecurity. | C01, C05 |
| `sens_q5` | **Multi-Sensory Environmental Overload**<br>How does your Champion cope in busy or bustling public spaces (supermarkets, malls, parties)? | 6–72+ m | Sensory filter capacity during unpredictable complex environments. | Assesses sensory threshold capacity in community settings. | C02, C05, C06 |
| `sens_q6` | **Proprioceptive Seeking & Pressure**<br>Does your Champion frequently seek out intense physical movement or pressure (crashing, jumping)? | 12–72+ m | Proprioceptive seeking behaviors (crashing, deep pressure hunger). | Measures proprioceptive processing efficiency and self-regulation. | C02, C03, C05 |
| `sens_q7` | **Tactile & Visual Avoidance**<br>Does your Champion actively avoid certain sensory sensations (messy hands, grass barefoot)? | 12–72+ m | Defensive avoidance of tactile textures (sticky, wet) or glare. | Evaluates sensory defensiveness profiles and texture thresholds. | C02, C05 |
| `sens_q8` | **Continuous Sound & Visual Fixation**<br>How does your Champion respond to continuous household background sounds (fans, running water)? | 6–72+ m | Response to rhythmic/continuous background auditory/visual stimuli. | Identifies sensory fascination, auditory gating, or visual fixations. | C02, C05 |
| `sens_q9` | **Sensory Recovery & Self-Soothing**<br>When overwhelmed by sensory discomfort, how quickly are they able to recover in a calm space? | 0–72+ m | Post-overload autonomic recovery time and return to homeostasis. | Measures nervous system resilience and co-regulation efficacy. | C02, C05, C06 |
| `sens_q10` | **Sensory Functional Life Impact**<br>How much do sensory preferences impact your family's daily routines and outings? | 0–72+ m | Overall functional accommodation required due to sensory needs. | Prioritizes occupational therapy sensory integration needs. | C02, C05 |

---

## 11. Domain 8: Feeding & Mealtimes (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `feed_q1` | **Food Variety & Repertoire Size**<br>What range of foods does your Champion comfortably eat across everyday family meals? | 6–72+ m | Total dietary breadth across protein, grain, fruit, and vegetable groups. | Distinguishes typical neophobia from pediatric feeding disorders / ARFID. | C01, C05 |
| `feed_q2` | **Texture Acceptance & Processing**<br>How does your Champion manage different food textures (crunchy, soft, purees, mixed)? | 6–72+ m | Sensory and motor processing of single vs mixed textures. | Evaluates oral sensory defensiveness and texture transition readiness. | C01, C05 |
| `feed_q3` | **Oral Motor Chewing Pattern**<br>How does your Champion chew solid or semi-solid foods before swallowing? | 9–72+ m | Oral motor mastication (suckling vs munching vs rotary chewing). | Assesses oral motor developmental stage and chewing efficiency. | C01, C05 |
| `feed_q4` | **Oral Management & Pocketing**<br>Does your Champion comfortably manage food in mouth without pocketing or frequent gagging? | 9–72+ m | Bolus formation, lingual lateralization, and oral clearance. | Identifies tongue lateralization deficits and oral hypo-sensitivity. | C01, C05 |
| `feed_q5` | **Self-Feeding Independence**<br>How does your Champion participate in feeding themselves (using fingers, spoons, forks)? | 9–72+ m | Independent grasp, transport, and oral targeting of feeding utensils. | Assesses motor praxis, hand-to-mouth coordination, and feeding autonomy. | C01, C05 |
| `feed_q6` | **Cup & Fluid Intake Mechanics**<br>How does your Champion drink liquids (open cup, straw cup, sippy cup, bottle)? | 6–72+ m | Fluid intake modalities and lip closure around cup/straw rim. | Measures lip seal strength and swallow maturation. | C01, C05 |
| `feed_q7` | **Mealtime Social Participation**<br>How does your Champion participate when sitting down for family meals? | 6–72+ m | Sustained engagement and postural endurance at dining table. | Evaluates mealtime regulation and postural stability during feeding. | C01, C05, C06 |
| `feed_q8` | **Rigidity & Presentation Specificity**<br>Does your Champion have specific rules about food appearance, packaging, or color? | 12–72+ m | Cognitive and visual rigidity regarding food presentation/brands. | Differentiates taste preference from cognitive-perceptual rigidity. | C02, C05, C06 |
| `feed_q9` | **Mealtime Distress & Refusal**<br>Does your Champion experience significant distress, crying, or meal refusal when offered food? | 6–72+ m | Emotional regulation and stress responses at meal times. | Measures feeding-related anxiety and relational feeding stress. | C05, C06 |
| `feed_q10` | **Family Mealtime Burden & Nutrition**<br>How would you describe the overall experience and stress level around daily mealtimes? | 0–72+ m | Caregiver burden and family functional disruption around feeding. | Assesses parental feeding stress and nutritional surveillance needs. | C01, C05, C06 |

---

## 12. Domain 9: Behaviour & Emotional Regulation (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `beh_q1` | **Emotional Expression & Dysregulation**<br>When your Champion experiences a big feeling, how do they usually show it? | 0–72+ m | Behavioral manifestations of affective distress (verbal, motor, aggressive). | Categorizes emotional topography and identifies safety risks. | C01, C03, C06 |
| `beh_q2` | **Acceptance of Co-Regulation**<br>When distressed, how easily do they accept comfort or cuddles from a familiar caregiver? | 0–72+ m | Caregiver co-regulation utilization and relational soothing receptivity. | Evaluates attachment security and relational co-regulation efficacy. | C01, C02, C06 |
| `beh_q3` | **Transitions & Activity Shifts**<br>How does your Champion handle moving from one activity to another (stopping play, bath)? | 12–72+ m | Cognitive and behavioral flexibility during task switching. | Assesses executive flexibility and need for visual/timer supports. | C01, C03, C06 |
| `beh_q4` | **Delayed Gratification & Waiting**<br>How does your Champion manage waiting for a brief moment (1 to 2 minutes)? | 18–72+ m | Inhibitory control and tolerance for brief delays of reinforcement. | Measures executive inhibitory capacity and ADHD hyperactivity traits. | C03, C06 |
| `beh_q5` | **Dysregulation Duration & Reset Velocity**<br>After becoming upset, how much time does your Champion need to return to a calm state? | 0–72+ m | Duration and recovery slope of acute emotional dysregulation episodes. | Differentiates normative brief tantrums (<10m) from prolonged distress (>30m). | C01, C03, C06 |
| `beh_q6` | **Sustained Attention in Preferred Tasks**<br>How long can your Champion stay focused on an activity they enjoy (blocks, books, puzzles)? | 12–72+ m | Sustained voluntary attention span during self-selected non-screen play. | Assesses attentional endurance and ADHD inattention patterns. | C01, C03, C07 |
| `beh_q7` | **Cognitive Flexibility & Routine Changes**<br>How does your Champion cope when plans change unexpectedly? | 12–72+ m | Tolerance for schedule variations and unexpected deviations. | Differentiates preference for routine from clinical insistence on sameness. | C02, C03, C06 |
| `beh_q8` | **Communicative Explanation of Distress**<br>Does your Champion let you know what caused their distress (using words, pointing)? | 12–72+ m | Functional communication of internal affective state and causes. | Measures functional communication needs and communicative dysregulation. | C01, C04, C06 |
| `beh_q9` | **Outburst Frequency & Severity**<br>How often do intense emotional outbursts or significant dysregulations occur in an average week? | 0–72+ m | Quantitative frequency of acute dysregulation episodes weekly. | Baseline severity metric for tracking behavioral interventions. | C01, C03, C06 |
| `beh_q10` | **Behavioral Functional Life Impact**<br>How much do emotional regulation challenges impact daily family peacefulness and routines? | 0–72+ m | Global psychosocial and family impairment from dysregulation. | Determines functional impairment and need for parent training (PMT). | C03, C06 |

---

## 13. Domain 10: Daily Routines & Sleep (10 Core Questions)

| ID | Title & Parent-Facing Prompt | Age Band | Behavioral Intent | Professional Utility | Course Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `rout_q1` | **Hand Washing & Hygiene**<br>How does your Champion participate in washing and drying their hands during daily routines? | 12–72+ m | Sequential execution and sensory tolerance of hand hygiene. | Assesses motor praxis, hygiene independence, and water/soap tolerance. | C01, C05 |
| `rout_q2` | **Toothbrushing & Oral Hygiene**<br>How does your Champion manage daily toothbrushing routines morning and night? | 12–72+ m | Oral sensory tolerance and motor cooperation during toothbrushing. | Evaluates oral sensory defensiveness and oral hygiene compliance. | C01, C05, C06 |
| `rout_q3` | **Dressing Cooperation**<br>Does your Champion help with getting dressed (pushing arms through sleeves, pulling pants)? | 12–72+ m | Postural cooperation, limb threading, and garment manipulation. | Measures body scheme awareness, bilateral dressing praxis, and self-care. | C01, C05 |
| `rout_q4` | **Footwear & Outerwear Routines**<br>How does your Champion cooperate with putting on shoes and outerwear before going out? | 18–72+ m | Footwear management (fastening velcro, orienting shoes). | Assesses foot-eye coordination, fine-motor fastening, and routines. | C01, C05 |
| `rout_q5` | **Toileting Awareness & Continence**<br>How is your Champion participating in toilet awareness or toileting routines? | 18–72+ m | Interoceptive bladder/bowel fullness awareness and toilet autonomy. | Evaluates interoceptive awareness and toilet training readiness. | C01, C05, C06 |
| `rout_q6` | **Overall Self-Care Independence (ADLs)**<br>How much active physical assistance does your Champion need across daily personal care? | 12–72+ m | Composite independence across basic Activities of Daily Living. | Determines functional independence level and occupational therapy goals. | C01, C05 |
| `rout_q7` | **Daily Sequence & Predictability**<br>Does your Champion recognize and anticipate predictable daily rhythms? | 9–72+ m | Cognitive comprehension and internal schema of sequential daily rhythms. | Assesses temporal orientation, script memory, and routine alignment. | C01, C06 |
| `rout_q8` | **Sleep Initiation & Settling**<br>How does your Champion typically settle down to fall asleep at night or naptime? | 0–72+ m | Sleep latency, physiological downregulation, and bedtime settling rituals. | Evaluates sleep onset latency, bedtime resistance, and sleep associations. | C01, C05, C06 |
| `rout_q9` | **Sleep Maintenance & Night Awakenings**<br>How consistently does your Champion sleep through the night without frequent awakenings? | 0–72+ m | Sleep continuity, night-waking frequency, and self-soothing back to sleep. | Assesses pediatric sleep architecture, parasomnias, and sleep debt. | C01, C05 |
| `rout_q10` | **Sleep Functional Impact & Alertness**<br>How well-rested does your Champion seem during the day, and how does sleep affect wellbeing? | 0–72+ m | Daytime alertness, daytime mood stability, and family sleep burden. | Determines daytime functional sequelae of sleep disruption. | C01, C05, C06 |

---

## 14. Verification & Quality Checklist

- [x] **10 Domains Covered**: All 10 developmental domains contain exactly 10 core questions (100 core questions).
- [x] **1 Universal Safety Gate**: `safety_skill_loss` implemented with neutral language and clinical priority flagging.
- [x] **Everyday Observable Language**: 100% of questions describe concrete behaviors without clinical diagnostic terminology.
- [x] **Non-Diagnostic Policy**: No automated diagnostic risk scores, labels, or clinical conclusions are rendered.
- [x] **Educational Course Mapping**: All questions map to ManoSetu parent education courses (C01–C08).
- [x] **Clean Modular Architecture**: Split cleanly into modular question banks under `src/data/questionBanks/` to prevent token limits and maintain codebase clarity.
- [x] **Zero Build / Lint Errors**: Tested and verified via `tsc --noEmit` and `vite build`.
