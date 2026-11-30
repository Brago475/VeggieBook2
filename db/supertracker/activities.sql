-- SuperTracker activity list (779 active activities), from the original
-- SuperTracker_Master tables as last updated Feb 29, 2012:
-- Physical_Activity_Items, Physical_Activity_Descriptions and
-- Physical_Activity_Attribute_Info. Intensity follows the original rule:
-- under 3 METs light, 3 to 5.9 moderate, 6 or more vigorous.
-- Load after 043_supertracker_activities.sql.

COPY st2_activity (id, name, category, mets, intensity, muscle, bone, position) FROM stdin;
1	Aerobics, low impact	conditioning	5.0	moderate	t	t	1
121	Walking, <2 mph	walking	2.0	light	f	f	2
2	Aerobics, high impact	conditioning	7.3	vigorous	t	t	3
122	Walking, 2 mph (30 min/mile)	walking	2.8	light	f	f	4
3	Aerobics, step, with 4-inch step	conditioning	5.5	moderate	t	t	5
123	Walking, 2.5 mph (24 min/mile)	walking	3.0	moderate	f	t	6
4	Aerobics, step, with 6-8 inch step	conditioning	7.5	vigorous	t	t	7
124	Walking, 2.8-3.2 mph (19-21 min/mile)	walking	3.5	moderate	f	t	8
5	Aerobics, step, with 10-12 inch step	conditioning	9.5	vigorous	t	t	9
125	Walking, 3.5 mph (17 min/mile)	walking	4.3	moderate	f	t	10
6	Aerobics, bench step class, general	conditioning	8.5	vigorous	t	t	11
126	Walking, 4 mph (15 min/mile)	walking	5.0	moderate	t	t	12
7	Aerobics, jazzercise (slimnastics)	conditioning	6.0	vigorous	f	f	13
127	Walking, 4.5 mph (13 min/mile)	walking	7.0	vigorous	t	t	14
8	Aerobics, water (water calisthenics)	conditioning	5.3	moderate	t	f	15
128	Walking, 5 mph (12 min/mile)	walking	8.3	vigorous	t	t	16
9	Aerobics, teaching exercise class	conditioning	6.8	vigorous	f	f	17
129	Walking, downhill, 2.5 mph	walking	3.3	moderate	f	f	18
10	Aerobics, wearing 10-15 lb weights	conditioning	10.0	vigorous	t	t	19
130	Walking, uphill (1-5% grade), 2.9-3.5 mph	walking	5.3	moderate	t	t	20
11	Aerobics, general	conditioning	7.3	vigorous	t	t	21
131	Walking, uphill (6-15% grade), 2.9-3.5 mph	walking	8.0	vigorous	t	t	22
12	Bicycling, 5.5 mph, leisure	conditioning	3.5	moderate	t	f	23
132	Walking, uphill (3% grade), 5 mph	walking	9.8	vigorous	t	t	24
13	Bicycling, 9.4 mph, leisure	conditioning	5.8	moderate	t	f	25
133	Walking, uphill, no load	walking	6.3	vigorous	t	t	26
14	Bicycling, <10 mph, to work or for pleasure	conditioning	4.0	moderate	t	f	27
134	Walking, uphill, with 0-9 lb load	walking	6.5	vigorous	t	t	28
15	Bicycling, 10-11.9 mph, low effort	conditioning	6.8	vigorous	t	f	29
135	Walking, uphill, with 10-20 lb load	walking	7.3	vigorous	t	t	30
16	Bicycling, 12-13.9 mph, medium effort	conditioning	8.0	vigorous	t	f	31
136	Walking, uphill, with 21-42 lb load	walking	8.3	vigorous	t	t	32
17	Bicycling, 14-15.9 mph, high effort	conditioning	10.0	vigorous	t	f	33
137	Walking, uphill, with >42 lb load	walking	9.0	vigorous	t	t	34
18	Bicycling, 16-19 mph racing or >19 mph drafting	conditioning	12.0	vigorous	t	f	35
138	Walking, up stairs (climbing stairs)	walking	8.0	vigorous	t	t	36
19	Bicycling, >20 mph, racing (not drafting)	conditioning	15.8	vigorous	t	f	37
139	Walking, up stairs (climbing stairs), slow pace	walking	4.0	moderate	t	t	38
20	Bicycling, general	conditioning	7.5	vigorous	t	f	39
140	Walking, up stairs (climbing stairs), fast pace	walking	8.8	vigorous	t	t	40
21	Bicycling, mountain, general	conditioning	8.5	vigorous	t	f	41
141	Walking, up stairs (climbing stairs), carrying 1-15 lb load	walking	5.0	moderate	t	t	42
22	Bicycling, mountain, uphill, high effort	conditioning	14.0	vigorous	t	f	43
142	Walking, up stairs (climbing stairs), carrying 16-24 lb load	walking	6.0	vigorous	t	t	44
23	Bicycling, mountain, competitive, racing	conditioning	16.0	vigorous	t	f	45
143	Walking, up stairs (climbing stairs), carrying 25-49 lb load	walking	8.0	vigorous	t	t	46
24	Bicycling, BMX	conditioning	8.5	vigorous	t	f	47
144	Walking, up stairs (climbing stairs), carrying 50-74 lb load	walking	10.0	vigorous	t	t	48
25	Bicycling, stationary, 30-50 watts, very low to low effort	conditioning	3.5	moderate	f	f	49
145	Walking, up stairs (climbing stairs), carrying >74 lb load	walking	12.0	vigorous	t	t	50
26	Bicycling, stationary, 51-89 watts, low to medium effort	conditioning	4.8	moderate	t	f	51
146	Walking, up stairs (climbing stairs), carrying load, general	walking	8.3	vigorous	t	t	52
27	Bicycling, stationary, 90-100 watts, medium to high effort	conditioning	6.8	vigorous	t	f	53
147	Walking, downstairs	walking	3.5	moderate	t	t	54
28	Bicycling, stationary, 101-160 watts, high effort	conditioning	8.8	vigorous	t	f	55
148	Walking, on a grass track	walking	4.8	moderate	f	f	56
29	Bicycling, stationary, 161-200 watts, high effort	conditioning	11.0	vigorous	t	f	57
149	Walking, on sand	walking	4.5	moderate	f	f	58
30	Bicycling, stationary, 201-270 watts, very high effort	conditioning	14.0	vigorous	t	f	59
150	Walking, for pleasure, general	walking	3.5	moderate	f	f	60
31	Bicycling, stationary, RPM/Spin bike class	conditioning	8.5	vigorous	t	f	61
151	Walking the dog	walking	3.0	moderate	f	f	62
32	Bicycling, stationary, upper body exercise, 40 rpm, medium effort (e.g. Airdyne arms only)	conditioning	4.3	moderate	t	f	63
152	Walking, with children, 2.5-3.1 mph	walking	4.0	moderate	t	f	64
33	Bicycling, stationary, general	conditioning	7.0	vigorous	t	f	65
153	Walking, pushing or pulling stroller with child, 2.5-3.1 mph	walking	4.0	moderate	t	f	66
34	Bicycling, 12 mph, seated, hands on brake hoods or bar drops, 80 rpm	conditioning	8.5	vigorous	t	f	67
154	Walking, carrying 15 lb child	walking	2.3	light	t	t	68
35	Bicycling, 12 mph, standing, hands on brake hoods, 60 rpm	conditioning	9.0	vigorous	t	f	69
155	Walking, carrying 15 lb load (e.g. suitcase)	walking	5.0	moderate	t	t	70
36	Bicycling, on dirt or farm road, medium pace	conditioning	5.8	moderate	t	f	71
156	Walking, pushing a wheelchair	walking	3.5	moderate	f	f	72
37	Dancing, ballet, rehearsal or class	conditioning	5.0	moderate	f	f	73
157	Walking/jogging combination (jogging <10 min)	walking	6.0	vigorous	t	t	74
38	Dancing, ballet, performance, high effort	conditioning	6.8	vigorous	t	f	75
158	Jogging, general	walking	7.0	vigorous	t	t	76
39	Dancing, jazz, rehearsal or class	conditioning	5.0	moderate	f	f	77
159	Jogging, in place	walking	8.0	vigorous	f	t	78
40	Dancing, jazz, performance, high effort	conditioning	6.8	vigorous	t	f	79
160	Jogging, on a mini-tramp	walking	4.5	moderate	t	t	80
41	Dancing, modern, rehearsal or class	conditioning	5.0	moderate	f	f	81
161	Running, general	walking	8.0	vigorous	t	t	82
42	Dancing, modern, performance, high effort	conditioning	6.8	vigorous	t	f	83
162	Running, 4 mph (13 min/mile)	walking	6.0	vigorous	t	t	84
43	Dancing, tap	conditioning	4.8	moderate	f	f	85
163	Running, 5 mph (12 min/mile)	walking	8.3	vigorous	t	t	86
44	Dancing, ballroom, cha cha	conditioning	3.0	moderate	f	f	87
164	Running, 5.2 mph (11.5 min/mile)	walking	9.0	vigorous	t	t	88
45	Dancing, ballroom, foxtrot	conditioning	3.0	moderate	f	f	89
165	Running, 6 mph (10 min/mile)	walking	9.8	vigorous	t	t	90
46	Dancing, ballroom, mambo	conditioning	3.0	moderate	f	f	91
166	Running, 6.7 mph (9 min/mile)	walking	10.5	vigorous	t	t	92
47	Dancing, ballroom, samba	conditioning	3.0	moderate	f	f	93
167	Running, 7 mph (8.5 min/mile)	walking	11.0	vigorous	t	t	94
48	Dancing, ballroom, tango	conditioning	3.0	moderate	f	f	95
168	Running, 7.5 mph (8 min/mile)	walking	11.5	vigorous	t	t	96
49	Dancing, ballroom, waltz	conditioning	3.0	moderate	f	f	97
169	Running, 8 mph (7.5 min/mile)	walking	11.8	vigorous	t	t	98
50	Dancing, ballroom, competitive, general	conditioning	11.3	vigorous	f	f	99
170	Running, 8.6 mph (7 min/mile)	walking	12.3	vigorous	t	t	100
51	Dancing, Greek	conditioning	4.5	moderate	f	f	101
171	Running, 9 mph (6.5 min/mile)	walking	12.8	vigorous	t	t	102
52	Dancing, Middle Eastern	conditioning	4.5	moderate	f	f	103
172	Running, 10 mph (6 min/mile)	walking	14.5	vigorous	t	t	104
53	Dancing, hula	conditioning	4.5	moderate	f	f	105
173	Running, 11 mph (5.5 min/mile)	walking	16.0	vigorous	t	t	106
54	Dancing, salsa	conditioning	4.5	moderate	f	f	107
174	Running, 12 mph (5 min/mile)	walking	19.0	vigorous	t	t	108
55	Dancing, merengue	conditioning	4.5	moderate	f	f	109
175	Running, 13 mph (4.6 min/mile)	walking	19.8	vigorous	t	t	110
56	Dancing, bamba y plena	conditioning	4.5	moderate	f	f	111
176	Running, 14 mph (4.3 min/mile)	walking	23.0	vigorous	t	t	112
57	Dancing, flamenco	conditioning	4.5	moderate	f	f	113
177	Running, marathon	walking	13.3	vigorous	t	t	114
58	Dancing, belly	conditioning	4.5	moderate	f	f	115
178	Running, up stairs	walking	15.0	vigorous	t	t	116
59	Dancing, swing	conditioning	4.5	moderate	f	f	117
179	Running, on a track, team practice	walking	10.0	vigorous	t	t	118
60	Dancing, contra	conditioning	7.8	vigorous	f	f	119
180	Running, cross country	walking	9.0	vigorous	t	t	120
61	Dancing, disco	conditioning	7.8	vigorous	f	f	121
181	Walking or hiking, backpacking	walking	7.8	vigorous	t	t	122
62	Dancing, folk	conditioning	7.8	vigorous	f	f	123
182	Hiking, through fields and hillsides	walking	5.3	moderate	t	t	124
63	Dancing, Irish step	conditioning	7.8	vigorous	f	f	125
183	Marching, military, medium pace	walking	4.5	moderate	f	f	126
64	Dancing, line	conditioning	7.8	vigorous	f	f	127
184	Marching, military, fast pace	walking	8.0	vigorous	f	f	128
65	Dancing, square or country	conditioning	7.8	vigorous	f	f	129
185	Nordic walking, with ski poles, 3.5-4 mph	walking	4.8	moderate	f	f	130
66	Dancing, polka	conditioning	7.8	vigorous	f	f	131
186	Nordic walking, with ski poles, 5 mph	walking	9.5	vigorous	f	f	132
67	Calisthenics, low effort (e.g. situps, abdominal crunches)	conditioning	2.8	light	t	f	133
187	Nordic walking, with ski poles, uphill	walking	6.8	vigorous	f	f	134
68	Calisthenics, low or medium effort (e.g. back exercises, up & down from floor)	conditioning	3.5	moderate	t	t	135
188	Walking, using crutches	walking	5.0	moderate	t	f	136
69	Calisthenics, medium effort	conditioning	5.3	moderate	t	t	137
189	Walking, to a neighbor's house, social reasons	walking	2.5	light	f	f	138
70	Calisthenics, high effort (e.g. pushups, situps, pullups, jumping jacks)	conditioning	8.0	vigorous	t	t	139
190	Walking, to work or class	walking	4.0	moderate	f	f	140
71	Gym or health club exercise, general	conditioning	5.5	moderate	t	t	141
191	Walking, from house to car/bus	walking	2.5	light	f	f	142
72	Gym or health club exercise, classes, general	conditioning	5.0	moderate	t	t	143
192	Walking, from car/bus to work	walking	2.5	light	f	f	144
73	Gym or health club exercise, classes, conditioning	conditioning	7.8	vigorous	t	t	145
193	Walking, up a ladder (climbing ladder)	walking	8.0	vigorous	f	f	146
74	Gym or health club exercise, gym/weight training combined in one visit	conditioning	5.0	moderate	t	t	147
194	Race walking	walking	6.5	vigorous	t	t	148
75	Circuit training, medium effort	conditioning	4.3	moderate	t	t	149
195	Walking, backwards, 3.5 mph	walking	6.0	vigorous	f	t	150
76	Circuit training, high effort including kettlebells, some aerobic movement with minimal rest	conditioning	8.0	vigorous	t	t	151
196	Walking, backwards, 3.5 mph, uphill (5% grade)	walking	8.0	vigorous	t	t	152
77	Curves™ exercise routines for women	conditioning	3.5	moderate	t	t	153
197	Water walking, slow pace	walking	2.5	light	f	f	154
79	Weight lifting, multiple exercises, 8-15 repetitions at varied resistance	conditioning	3.5	moderate	t	t	155
198	Water walking, medium pace	walking	4.5	moderate	t	f	156
78	Weight lifting, power lifting, body building, high effort	conditioning	6.0	vigorous	t	t	157
199	Water walking, fast pace	walking	6.8	vigorous	t	f	158
80	Weight lifting, squats, slow or explosive effort	conditioning	5.0	moderate	t	t	159
200	Hiking, cross country	walking	6.0	vigorous	t	t	160
81	Elliptical machine, medium effort	conditioning	5.0	moderate	t	f	161
201	Running, pushing a wheelchair or stroller	walking	8.0	vigorous	t	t	162
82	Stair-treadmill machine, general	conditioning	9.0	vigorous	t	t	163
205	Archery	sports	4.2	moderate	f	f	164
83	Ski machine, general	conditioning	6.8	vigorous	f	f	165
206	Auto racing, open wheel car	sports	8.5	vigorous	f	f	166
84	Rowing machine, 100 watts, medium effort	conditioning	7.0	vigorous	t	f	167
207	Badminton, singles and doubles, social	sports	5.5	moderate	f	f	168
85	Rowing machine, 150 watts, high effort	conditioning	8.5	vigorous	t	t	169
208	Badminton, competitive	sports	7.0	vigorous	t	t	170
86	Rowing machine, 200 watts, very high effort	conditioning	12.0	vigorous	t	t	171
209	Baseball, fast pitch	sports	5.0	moderate	f	t	172
87	Rowing machine, general, medium effort	conditioning	4.8	moderate	f	f	173
210	Baseball, slow pitch	sports	5.0	moderate	f	f	174
88	Rowing machine, general, high effort	conditioning	6.0	vigorous	t	t	175
211	Baseball, playing catch	sports	2.5	light	f	f	176
89	Arm ergometer, upper body exercise	conditioning	2.8	light	t	f	177
212	Basketball, playing a game	sports	8.0	vigorous	t	t	178
90	Jumping rope, general	conditioning	12.3	vigorous	t	t	179
213	Basketball, shooting baskets	sports	4.5	moderate	f	t	180
91	Slide board exercises, general	conditioning	11.0	vigorous	f	f	181
214	Basketball, drills, practice	sports	9.3	vigorous	t	t	182
92	Exercise ball (e.g. Fitball)	conditioning	2.8	light	t	f	183
215	Basketball, wheelchair	sports	7.7	vigorous	t	t	184
93	Stretching, mild	conditioning	2.3	light	f	f	185
216	Basketball, officiating (referee)	sports	7.0	vigorous	f	f	186
94	Pilates	conditioning	3.0	moderate	f	f	187
217	Basketball, general	sports	6.5	vigorous	t	t	188
95	Yoga, hatha	conditioning	2.5	light	f	f	189
218	Boating, power, driving	sports	2.5	light	f	f	190
700	Make-up artist	occupation	1.8	light	f	f	191
96	Yoga, power	conditioning	4.0	moderate	t	f	192
219	Boating, power, passenger	sports	1.3	light	f	f	193
97	Yoga, Nadi Shodhana (breathing exercises)	conditioning	2.0	light	f	f	194
220	Bocce ball	sports	3.2	moderate	f	f	195
98	Yoga, Surya Namaskar (sun salutation)	conditioning	3.3	moderate	f	f	196
221	Bowling, bowling alley	sports	3.7	moderate	f	f	197
99	Teaching yoga class, sitting	conditioning	2.8	light	f	f	198
222	Bowling, lawn	sports	3.2	moderate	f	f	199
100	Tai chi, general	conditioning	3.0	moderate	f	f	200
223	Bowling, general	sports	3.0	moderate	f	f	201
101	Tai chi, sitting, low effort	conditioning	1.5	light	f	f	202
224	Boxing, in ring, general	sports	12.8	vigorous	t	t	203
102	Qi gong, general	conditioning	3.0	moderate	f	f	204
225	Boxing, punching bag	sports	5.5	moderate	t	t	205
103	Qi gong, sitting, low effort	conditioning	1.5	light	f	f	206
226	Boxing, sparring	sports	7.7	vigorous	t	t	207
104	Exercise video or TV program, low effort (e.g. yoga, stretching)	conditioning	2.3	light	f	f	208
227	Broomball	sports	7.0	vigorous	t	t	209
105	Exercise video or TV program, medium effort (e.g. cardio-resistance)	conditioning	4.0	moderate	t	t	210
228	Canoeing or rowing, for pleasure	sports	3.5	moderate	f	f	211
106	Exercise video or TV program, high effort (e.g. cardio-resistance)	conditioning	6.0	vigorous	t	t	212
229	Canoeing or rowing, 2-3.9 mph, low effort	sports	2.7	light	t	f	213
107	Active video game (e.g. Wii Fit), low effort	conditioning	2.3	light	f	f	214
230	Canoeing or rowing, 4-5.9 mph, medium effort	sports	5.7	moderate	t	f	215
108	Active video game (e.g. Wii Fit), medium effort	conditioning	3.8	moderate	f	f	216
231	Canoeing or rowing, >6 mph, high effort	sports	12.5	vigorous	t	t	217
109	Active video/arcade game (e.g. Dance Dance Revolution), high effort	conditioning	7.2	vigorous	f	f	218
232	Canoeing or rowing, in competition (crew or sculling)	sports	12.0	vigorous	t	t	219
110	Army type obstacle course	conditioning	5.0	moderate	t	t	220
233	Canoeing, camping	sports	4.0	moderate	f	f	221
111	Boot camp training program	conditioning	5.0	moderate	t	t	222
234	Canoeing, portaging	sports	7.0	vigorous	t	f	223
235	Coaching sports (e.g. football, soccer, basketball, baseball, swimming)	sports	4.0	moderate	f	f	224
236	Coaching sports, actively playing	sports	8.0	vigorous	f	f	225
237	Cheerleading, competitive, gymnastic moves	sports	6.0	vigorous	t	t	226
238	Cricket	sports	4.7	moderate	t	f	227
239	Croquet	sports	3.2	moderate	f	f	228
240	Curling	sports	4.0	moderate	f	f	229
241	Darts, wall or lawn	sports	2.5	light	f	f	230
242	Diving, springboard or platform	sports	3.0	moderate	t	t	231
818	Dodgeball	sports	5.7	moderate	f	f	232
243	Dog sledding (mushing), driving	sports	7.5	vigorous	f	f	233
244	Dog sledding (mushing), passenger	sports	2.5	light	f	f	234
245	Drag racing, pushing or driving a car	sports	6.0	vigorous	f	f	235
246	Fencing	sports	6.0	vigorous	f	f	236
247	Fishing, boat, sitting	sports	2.0	light	f	f	237
248	Fishing, river bank, standing	sports	3.5	moderate	f	f	238
249	Fishing, river bank, walking	sports	4.0	moderate	f	f	239
250	Fishing, stream, in waders	sports	6.0	vigorous	f	f	240
251	Fishing, ice, sitting	sports	2.0	light	f	f	241
252	Fishing, crab	sports	4.5	moderate	f	f	242
253	Fishing, jog or line, standing	sports	1.8	light	f	f	243
254	Fishing, dip net, setting net and retrieving fish	sports	3.5	moderate	f	f	244
255	Fishing, set net, setting net and retrieving fish	sports	3.7	moderate	f	f	245
256	Fishing, fishing wheel, setting net and retrieving fish	sports	3.0	moderate	f	f	246
257	Fishing, general	sports	3.5	moderate	f	f	247
258	Football, playing catch	sports	2.5	light	f	f	248
259	Football, competitive	sports	8.0	vigorous	t	t	249
260	Football, touch or flag, low effort	sports	4.0	moderate	t	t	250
261	Football, touch or flag, medium to high effort	sports	8.0	vigorous	t	t	251
262	Frisbee, general	sports	3.0	moderate	f	f	252
263	Frisbee, ultimate	sports	8.0	vigorous	t	t	253
264	Golf, using power cart	sports	3.5	moderate	f	f	254
265	Golf, walking, pulling clubs	sports	5.2	moderate	f	f	255
266	Golf, walking, carrying clubs	sports	4.2	moderate	t	t	256
267	Golf, miniature	sports	3.0	moderate	f	f	257
268	Golf, driving range	sports	3.0	moderate	f	f	258
269	Golf, general	sports	4.7	moderate	f	f	259
270	Gymnastics, general	sports	3.7	moderate	t	t	260
271	Hacky sack	sports	4.0	moderate	f	f	261
272	Handball, team	sports	8.0	vigorous	t	t	262
273	Handball, general	sports	12.0	vigorous	f	f	263
274	Hang gliding	sports	3.5	moderate	f	f	264
275	High ropes course	sports	4.0	moderate	f	f	265
276	Hockey, field	sports	7.7	vigorous	t	t	266
277	Hockey, ice, general	sports	8.0	vigorous	t	t	267
278	Hockey, ice, competitive	sports	10.0	vigorous	t	t	268
279	Horseback riding, walking	sports	3.7	moderate	f	f	269
280	Horseback riding, trotting	sports	5.7	moderate	f	f	270
281	Horseback riding, canter or gallop	sports	7.2	vigorous	f	f	271
282	Horseback riding, jumping	sports	9.0	vigorous	f	f	272
283	Driving horse cart, standing or sitting	sports	1.8	light	f	f	273
284	Horseback riding, saddling horse or grooming horse	sports	4.5	moderate	f	f	274
285	Horseback riding, feeding horse, cleaning stall	sports	4.2	moderate	f	f	275
286	Horseback riding, general	sports	5.5	moderate	f	f	276
287	Horseshoes (quoits)	sports	3.0	moderate	f	f	277
288	Hunting, large animals (e.g. deer, elk)	sports	6.0	vigorous	f	f	278
289	Hunting, large animals, from hunting stand	sports	2.5	light	f	f	279
290	Hunting large animals, from car, plane or boat	sports	2.0	light	f	f	280
291	Hunting, small animals (e.g. rabbit, squirrel, raccoon)	sports	5.0	moderate	f	f	281
292	Hunting, birds	sports	3.2	moderate	f	f	282
293	Hunting, pheasants or grouse	sports	6.0	vigorous	f	f	283
294	Hunting, duck, wading	sports	2.5	light	f	f	284
295	Hunting, wild pigs	sports	3.2	moderate	f	f	285
296	Hunting, squirrel	sports	3.0	moderate	f	f	286
297	Hunting, hiking with gear	sports	9.5	vigorous	t	t	287
298	Hunting, trapping game	sports	2.0	light	f	f	288
299	Hunting, bow and arrow or crossbow	sports	2.5	light	f	f	289
300	Hunting, general	sports	5.0	moderate	f	f	290
301	Jai alai	sports	12.0	vigorous	t	t	291
302	Jet skiing	sports	7.0	vigorous	f	f	292
303	Juggling	sports	4.0	moderate	f	f	293
304	Jumping rope, slow pace (<100 skips/min)	sports	8.8	vigorous	f	t	294
305	Jumping rope, medium pace (100-120 skips/min)	sports	11.8	vigorous	t	t	295
306	Jumping rope, fast pace (120-160 skips/min)	sports	12.3	vigorous	t	t	296
307	Kayaking	sports	5.0	moderate	t	t	297
308	Kickball	sports	7.0	vigorous	t	t	298
309	Lacrosse	sports	8.0	vigorous	t	t	299
310	Martial arts, slow pace (e.g. novice performers, practice)	sports	5.2	moderate	t	t	300
311	Martial arts (e.g. judo, jujitsu, karate, kick boxing, tae kwan do, tai-bo, Muay Thai)	sports	10.3	vigorous	t	t	301
312	Motor-cross	sports	4.0	moderate	f	f	302
313	Orienteering	sports	9.0	vigorous	f	f	303
314	Paddleball, general	sports	6.0	vigorous	t	f	304
315	Paddleball, competitive	sports	10.0	vigorous	t	t	305
316	Paddle boarding, standing	sports	6.0	vigorous	f	f	306
317	Paddle boating	sports	4.0	moderate	t	t	307
318	Ping pong (table tennis)	sports	4.0	moderate	f	f	308
319	Pistol or trap shooting, standing	sports	2.5	light	f	f	309
331	Playing on playground equipment	sports	5.7	moderate	f	f	310
320	Polo	sports	8.0	vigorous	t	f	311
321	Racquetball, general	sports	7.0	vigorous	t	f	312
322	Racquetball, competitive	sports	10.0	vigorous	t	t	313
323	Rock climbing, ascending or traversing rock, low to medium difficulty	sports	5.7	moderate	t	t	314
324	Rock climbing, ascending rock, high difficulty	sports	7.5	vigorous	t	t	315
325	Rock climbing, rappelling	sports	5.0	moderate	f	f	316
326	Rock climbing, general	sports	8.0	vigorous	t	t	317
821	Rodeo sports, low effort	sports	4.0	moderate	f	f	318
822	Rodeo sports, medium effort	sports	5.5	moderate	t	f	319
823	Rodeo sports, high effort	sports	7.0	vigorous	t	f	320
327	Rollerblading (in-line skating), recreational pace, 9 mph	sports	7.5	vigorous	t	f	321
328	Rollerblading (in-line skating), medium pace, 11 mph	sports	9.8	vigorous	t	f	322
329	Rollerblading (in-line skating), fast pace, 13-13.6 mph	sports	12.3	vigorous	t	f	323
330	Rollerblading (in-line skating), max effort 15 mph	sports	14.0	vigorous	t	f	324
332	Rugby, union, competitive	sports	8.3	vigorous	t	t	325
333	Rugby, touch, non-competitive	sports	6.2	vigorous	t	t	326
334	Sailing, general	sports	3.0	moderate	f	f	327
335	Sailing, competition	sports	4.5	moderate	f	f	328
336	Sailing, ocean, leisure	sports	3.2	moderate	f	f	329
337	Sailing, ice sailing	sports	3.0	moderate	f	f	330
338	Scuba diving or skindiving, general	sports	7.0	vigorous	f	f	331
339	Scuba diving or skindiving, medium effort	sports	11.8	vigorous	t	f	332
340	Scuba diving or skindiving, high effort	sports	15.8	vigorous	t	f	333
341	Shooting pool (billiards)	sports	2.5	light	f	f	334
342	Shooting a rifle, lying down	sports	2.2	light	f	f	335
343	Shooting a rifle, kneeling or standing	sports	2.5	light	f	f	336
344	Shuffleboard	sports	3.0	moderate	f	f	337
345	Skateboarding, medium effort	sports	5.0	moderate	t	f	338
346	Skateboarding, competitive, high effort	sports	6.0	vigorous	t	f	339
347	Skating, ice, <9 mph	sports	5.5	moderate	t	f	340
348	Skating, ice, >9 mph	sports	9.0	vigorous	t	f	341
349	Skating, ice dancing	sports	14.0	vigorous	t	f	342
350	Skating, ice, general	sports	7.0	vigorous	t	f	343
351	Skating, roller	sports	7.0	vigorous	t	f	344
352	Skating, roller, elite racer	sports	12.5	vigorous	t	f	345
353	Skiing, downhill, low effort	sports	4.2	moderate	t	f	346
354	Skiing, downhill, medium effort	sports	5.2	moderate	t	f	347
355	Skiing, downhill, high effort, racing	sports	8.0	vigorous	t	t	348
356	Skiing, water	sports	6.0	vigorous	t	f	349
357	Skiing, snow, general	sports	7.0	vigorous	t	f	350
358	Skating, speed, competitive	sports	13.3	vigorous	t	f	351
359	Skiing, cross country, slow speed (2.5 mph)	sports	6.7	vigorous	f	f	352
360	Skiing, cross country, medium speed (4-4.9 mph)	sports	9.0	vigorous	t	f	353
361	Skiing, cross country, fast speed (5-7.9 mph)	sports	12.5	vigorous	t	f	354
362	Skiing, cross country, >8 mph, elite skier, racing	sports	15.0	vigorous	t	f	355
363	Skiing, cross country, hard snow, uphill, maximum (snow mountaineering)	sports	15.5	vigorous	t	t	356
364	Skiing, cross country, skating style	sports	13.3	vigorous	t	f	357
365	Skiing, cross country, biathlon, skating style	sports	13.5	vigorous	t	f	358
366	Ski jumping (climb up carrying skis)	sports	7.0	vigorous	t	t	359
367	Sky diving, base jumping, or bungee jumping	sports	3.5	moderate	f	f	360
368	Sledding or tobogganing	sports	7.0	vigorous	f	f	361
369	Bobsledding or luge	sports	7.0	vigorous	f	f	362
370	Snorkeling	sports	5.0	moderate	f	f	363
371	Snowboarding, low effort	sports	4.2	moderate	t	f	364
372	Snowboarding, medium effort	sports	5.2	moderate	t	f	365
373	Snowmobiling, driving	sports	3.5	moderate	f	f	366
374	Snowmobiling, passenger	sports	2.0	light	f	f	367
375	Snow shoeing, medium effort	sports	5.2	moderate	f	f	368
376	Snow shoeing, high effort	sports	10.0	vigorous	t	f	369
377	Soccer, casual	sports	7.0	vigorous	t	f	370
378	Soccer, competitive	sports	10.0	vigorous	t	t	371
379	Softball, fast pitch	sports	5.0	moderate	f	t	372
380	Softball, slow pitch	sports	5.0	moderate	f	f	373
381	Softball, pitching	sports	6.0	vigorous	t	f	374
382	Softball, practice	sports	4.0	moderate	f	f	375
383	Softball, officiating (referee)	sports	4.0	moderate	f	f	376
384	Squash	sports	7.2	vigorous	t	t	377
385	Surfing, body or board	sports	3.0	moderate	t	f	378
386	Surfing, body or board, competitive	sports	5.0	moderate	t	f	379
387	Swimming, leisurely, not lap swimming	sports	6.0	vigorous	f	f	380
388	Swimming, freestyle, slow, low or medium effort	sports	5.7	moderate	t	f	381
389	Swimming, freestyle, fast, high effort	sports	9.8	vigorous	t	f	382
390	Swimming, crawl, medium speed (~50 yds/min)	sports	8.3	vigorous	t	f	383
391	Swimming, crawl, fast speed (~75 yds/min)	sports	10.0	vigorous	t	f	384
392	Swimming, backstroke, recreational	sports	4.7	moderate	t	f	385
393	Swimming, backstroke, training or competition	sports	9.5	vigorous	t	f	386
394	Swimming, breaststroke, recreational	sports	5.2	moderate	t	f	387
395	Swimming, breaststroke, training or competition	sports	10.3	vigorous	t	f	388
396	Swimming, butterfly	sports	13.8	vigorous	t	f	389
397	Swimming, sidestroke	sports	7.0	vigorous	t	f	390
398	Swimming, lake, ocean, or river	sports	6.0	vigorous	t	f	391
399	Swimming, treading water, medium effort	sports	3.5	moderate	t	f	392
400	Swimming, treading water, high effort	sports	9.8	vigorous	t	f	393
401	Swimming, synchronized	sports	8.0	vigorous	f	f	394
825	Tetherball	sports	5.7	moderate	f	f	395
402	Tennis, singles	sports	8.0	vigorous	t	t	396
403	Tennis, doubles	sports	4.5	moderate	t	t	397
404	Tennis, hitting balls, medium effort	sports	5.0	moderate	t	f	398
405	Tennis, general	sports	7.2	vigorous	t	t	399
406	Track and field (high jump, long jump, triple jump, javelin, pole vault)	sports	6.0	vigorous	t	t	400
407	Track and field (shot, discus, hammer throw)	sports	4.0	moderate	t	t	401
408	Track and field (steeplechase, hurdles)	sports	10.0	vigorous	t	t	402
409	Trampoline, recreational	sports	3.5	moderate	f	t	403
410	Trampoline, competitive	sports	4.5	moderate	t	t	404
411	Volleyball, non-competitive, 6-9 member team	sports	3.0	moderate	f	f	405
412	Volleyball, competitive, in gym	sports	6.0	vigorous	t	t	406
413	Volleyball, beach	sports	8.0	vigorous	t	t	407
414	Volleyball, general	sports	4.0	moderate	t	t	408
415	Wakeboarding	sports	6.0	vigorous	t	f	409
416	Wallyball	sports	7.0	vigorous	f	f	410
417	Water polo	sports	10.0	vigorous	t	f	411
418	Water jogging	sports	9.8	vigorous	t	f	412
419	Water volleyball	sports	3.0	moderate	t	f	413
420	Whitewater rafting	sports	5.0	moderate	t	f	414
421	Windsurfing (boardsailing), general	sports	3.0	moderate	f	f	415
422	Windsurfing, not pumping for speed	sports	5.0	moderate	f	f	416
423	Windsurfing or kitesurfing, crossing trial	sports	11.0	vigorous	t	f	417
424	Windsurfing, competition, pumping for speed	sports	13.5	vigorous	t	f	418
425	Wrestling	sports	6.0	vigorous	t	t	419
437	Cleaning, low effort (e.g. straightening up, changing linens, taking out trash)	home	2.5	light	f	f	420
438	Cleaning, medium effort (e.g. washing car, cleaning garage)	home	3.5	moderate	t	f	421
439	Cleaning, scrubbing, on hands and knees, low effort	home	2.0	light	f	f	422
440	Cleaning, scrubbing, on hands and knees, medium effort	home	3.5	moderate	f	f	423
441	Cleaning, scrubbing, on hands and knees, high effort	home	6.5	vigorous	f	f	424
442	Cleaning, sweeping, low effort	home	2.2	light	f	f	425
443	Cleaning, sweeping, medium effort	home	3.7	moderate	f	f	426
444	Cleaning, sweeping floors or carpets	home	3.2	moderate	f	f	427
445	Cleaning, sweeping garage, sidewalk or outside of house	home	4.0	moderate	f	f	428
446	Cleaning, vacuuming	home	3.2	moderate	f	f	429
447	Cleaning, mopping, low effort	home	2.5	light	f	f	430
448	Cleaning, mopping, medium effort	home	3.5	moderate	f	f	431
449	Cleaning, dusting	home	2.2	light	f	f	432
450	Cleaning, polishing furniture	home	2.2	light	f	f	433
451	Cleaning, washing windows	home	3.2	moderate	f	f	434
452	Cleaning, house, general, medium effort	home	3.2	moderate	f	f	435
453	Making beds	home	3.2	moderate	f	f	436
454	Changing bed sheets	home	3.2	moderate	f	f	437
455	Watering plants	home	2.5	light	f	f	438
456	Organizing a room	home	4.7	moderate	f	f	439
457	Moving furniture or household items, lifting light loads	home	5.0	moderate	t	t	440
458	Moving furniture or household items, carrying boxes	home	5.7	moderate	t	t	441
459	Moving furniture or household items, carrying upstairs	home	9.0	vigorous	t	t	442
460	Doing laundry, low effort	home	2.0	light	f	f	443
461	Doing laundry, medium effort	home	4.0	moderate	f	f	444
462	Putting away clothes or gathering clothes to pack	home	2.2	light	f	f	445
463	Putting away household items, medium effort	home	3.0	moderate	f	f	446
464	Ironing	home	1.8	light	f	f	447
465	Sewing or knitting, sitting	home	1.3	light	f	f	448
466	Sewing, with a machine	home	2.7	light	f	f	449
467	Cooking, low effort	home	2.0	light	f	f	450
468	Cooking, medium effort	home	3.5	moderate	f	f	451
469	Cooking, walking	home	2.5	light	f	f	452
470	Setting the table, walking or standing	home	2.5	light	f	f	453
471	Serving food, walking or standing	home	2.5	light	f	f	454
472	Clearing dishes from table	home	2.5	light	f	f	455
473	Washing dishes	home	1.8	light	f	f	456
474	Kitchen activities, general, medium effort	home	3.2	moderate	f	f	457
475	Doing housework, multiple tasks at once, low effort	home	2.7	light	f	f	458
476	Doing housework, multiple tasks at once, medium effort	home	3.5	moderate	f	f	459
477	Doing housework, multiple tasks at once, high effort	home	4.2	moderate	f	f	460
478	Grocery shopping	home	2.2	light	f	f	461
479	Grocery shopping, carrying bags upstairs	home	7.5	vigorous	t	f	462
480	Grocery shopping, carrying or putting away groceries	home	2.5	light	f	f	463
481	Child care, sitting or kneeling, low effort	home	2.0	light	f	f	464
482	Child care, standing, medium effort	home	3.0	moderate	f	f	465
483	Child care, standing, holding child	home	2.0	light	t	f	466
484	Child care, walking while carrying small child, <15 lbs	home	2.2	light	t	f	467
485	Child care, walking while carrying small child, ≥15 lbs	home	3.0	moderate	t	f	468
486	Child care, infant, general	home	2.5	light	f	f	469
487	Playing with children, sitting, low effort	home	2.2	light	f	f	470
488	Playing with children, standing, low effort	home	2.7	light	f	f	471
489	Playing with children, walking or running, medium effort	home	3.5	moderate	t	f	472
490	Playing with children, walking or running, high effort	home	5.7	moderate	t	t	473
491	Elder care, disabled adult, low effort (e.g. feeding, combing hair)	home	2.2	light	f	f	474
492	Elder care, disabled adult, medium effort (e.g. bathing, dressing)	home	4.0	moderate	f	f	475
493	Feeding animals	home	2.5	light	f	f	476
494	Taking care of animals, general	home	2.2	light	f	f	477
495	Playing with animals, sitting, low effort	home	2.5	light	f	f	478
496	Playing with animals, standing, low effort	home	2.7	light	f	f	479
497	Playing with animals, walking or running, low effort	home	3.0	moderate	f	f	480
498	Playing with animals, walking or running, medium effort	home	4.0	moderate	f	f	481
499	Playing with animals, walking or running, high effort	home	5.0	moderate	t	t	482
500	Giving dog a bath, standing	home	3.5	moderate	f	f	483
501	Gardening, general	home	3.7	moderate	t	t	484
502	Gardening, using heavy power tools (e.g. tiller, chain saw)	home	5.7	moderate	t	t	485
503	Gardening, using containers	home	2.2	light	f	f	486
504	Gathering gardening tools, walking	home	3.0	moderate	f	f	487
505	Digging, spading, filling garden, composting, low to medium effort	home	3.5	moderate	t	f	488
506	Digging, spading, filling garden, composting, high effort	home	7.7	vigorous	t	f	489
507	Picking flowers, walking/standing	home	3.2	moderate	f	f	490
508	Weeding garden, low to medium effort	home	3.5	moderate	f	f	491
509	Weeding garden, using a hoe, medium to high effort	home	5.0	moderate	t	f	492
510	Planting or potting plants, low effort	home	2.0	light	f	f	493
511	Planting garden or crops, medium effort	home	4.2	moderate	t	f	494
512	Planting shrubs, medium effort	home	4.2	moderate	t	f	495
513	Planting trees	home	4.5	moderate	t	f	496
514	Picking or harvesting fruits/vegetables, medium effort	home	3.5	moderate	t	f	497
515	Picking or harvesting fruits/vegetables, high effort	home	4.5	moderate	t	f	498
516	Felling trees, large	home	8.3	vigorous	t	t	499
517	Felling trees, small or medium	home	5.2	moderate	t	f	500
518	Watering lawn or garden, standing or walking	home	1.5	light	f	f	501
519	Yard work, general, low effort	home	3.0	moderate	f	f	502
520	Yard work, general, medium effort	home	4.0	moderate	t	f	503
521	Yard work, general, high effort	home	6.0	vigorous	t	t	504
522	Laying sod	home	5.0	moderate	f	f	505
523	Fertilizing or seeding lawn, walking	home	3.0	moderate	f	f	506
524	Mowing lawn, riding mower	home	2.5	light	f	f	507
525	Mowing lawn, hand mower, walking	home	6.0	vigorous	t	t	508
526	Mowing lawn, power mower, walking, low to medium effort	home	4.5	moderate	f	f	509
527	Mowing lawn, power mower, walking, medium to high effort	home	5.0	moderate	f	f	510
528	Mowing lawn, general	home	5.5	moderate	f	f	511
529	Picking up yard, walking/standing, low effort	home	3.2	moderate	f	f	512
530	Pushing a wheelbarrow	home	5.5	moderate	t	f	513
531	Sacking leaves or grass	home	4.0	moderate	f	f	514
532	Raking leaves or lawn	home	3.7	moderate	t	f	515
533	Using a leaf blower or edger	home	3.5	moderate	f	f	516
534	Trimming shrubs or trees, manual cutter	home	4.0	moderate	f	f	517
535	Trimming shrubs or trees, power cutter	home	3.5	moderate	f	f	518
536	Carrying, loading or stacking wood/lumber, low to medium effort	home	3.2	moderate	t	t	519
537	Carrying, loading or stacking wood/lumber, high effort	home	5.5	moderate	t	t	520
538	Chopping wood, splitting logs, medium effort	home	4.5	moderate	t	t	521
539	Chopping wood, splitting logs, high effort	home	6.2	vigorous	t	t	522
540	Clearing light brush, medium effort	home	3.5	moderate	f	f	523
541	Clearing brush or land, hauling branches, high effort	home	6.2	vigorous	t	t	524
542	Shoveling dirt or mud	home	5.5	moderate	t	t	525
543	Shoveling snow, by hand, medium effort	home	5.2	moderate	t	t	526
544	Shoveling snow, by hand, high effort	home	7.5	vigorous	t	t	527
545	Using a snow blower, walking and pushing	home	2.5	light	f	f	528
546	Riding snow blower	home	3.0	moderate	f	f	529
547	Raking roof with snow rake	home	4.0	moderate	t	f	530
548	Car repair (auto), low to medium effort	home	3.2	moderate	f	f	531
549	Car repair (auto), body work	home	4.0	moderate	f	f	532
550	Washing car	home	2.0	light	f	f	533
551	Waxing car	home	2.0	light	f	f	534
552	Home repair, general, low effort	home	2.5	light	f	f	535
553	Home repair, general, medium effort	home	4.5	moderate	f	f	536
554	Home repair, general, high effort	home	6.0	vigorous	f	f	537
555	Carpentry, remodeling home, low effort	home	2.2	light	f	f	538
556	Carpentry, remodeling home, medium effort	home	4.0	moderate	t	f	539
557	Carpentry, finishing cabinets or furniture	home	3.2	moderate	f	f	540
558	Carpentry, building a fence	home	3.7	moderate	t	f	541
559	Carpentry, installing rain gutters	home	6.0	vigorous	t	f	542
560	Carpentry, sawing hardwood	home	6.0	vigorous	t	f	543
561	Carpentry, in a workshop, general	home	3.0	moderate	f	f	544
562	Hammering nails	home	3.0	moderate	f	f	545
563	Sanding floors with a power sander	home	4.5	moderate	t	f	546
564	Laying or removing carpet	home	4.5	moderate	t	f	547
565	Laying tile or linoleum	home	3.7	moderate	t	f	548
566	Repairing appliances	home	3.0	moderate	f	f	549
567	Painting, inside house	home	3.2	moderate	f	f	550
568	Painting, outside house	home	5.0	moderate	t	f	551
569	Scraping paint	home	3.2	moderate	f	f	552
570	Wallpapering	home	3.2	moderate	f	f	553
571	Hanging sheet rock, inside house	home	5.0	moderate	t	f	554
572	Plumbing	home	3.0	moderate	f	f	555
573	Caulking	home	4.5	moderate	f	f	556
574	Cleaning gutters	home	5.0	moderate	t	f	557
575	Roofing	home	6.0	vigorous	t	f	558
576	Scraping and painting sailboat or powerboat	home	4.5	moderate	t	f	559
577	Spreading dirt with a shovel	home	5.0	moderate	t	f	560
578	Washing or painting a fence	home	4.5	moderate	f	f	561
579	Driving tractor	home	2.7	light	f	f	562
606	Typing, computer or typewriter	occupation	1.3	light	f	f	563
607	Sitting at work, meeting	occupation	1.5	light	f	f	564
608	Sitting at work, doing low effort work	occupation	1.5	light	f	f	565
609	Sitting at work, doing medium effort work	occupation	2.5	light	f	f	566
610	Standing at work, doing low effort work	occupation	3.0	moderate	f	f	567
611	Standing at work, doing low to medium effort work	occupation	3.0	moderate	f	f	568
612	Standing at work, doing medium to high effort work	occupation	4.5	moderate	f	f	569
613	Standing at work, lifting continuously (10-20 lbs)	occupation	4.5	moderate	t	t	570
614	Standing at work, lifting intermittently (50 lbs)	occupation	3.5	moderate	t	f	571
615	Walking/standing combination at work	occupation	3.0	moderate	f	f	572
616	Walking at work, very slow pace (<2 mph)	occupation	2.0	light	f	f	573
617	Walking at work, slow pace (2.5 mph), carrying light objects (< 25 lbs)	occupation	3.5	moderate	f	f	574
618	Walking at work, slow pace (2.5 mph), carrying heavy objects (> 25 lbs)	occupation	3.7	moderate	t	f	575
619	Walking at work, medium pace (3 mph)	occupation	3.5	moderate	f	f	576
620	Walking at work, medium pace (3 mph), carrying light objects (< 25 lbs)	occupation	4.5	moderate	t	f	577
621	Walking at work, fast pace (3.5 mph)	occupation	4.2	moderate	f	f	578
622	Walking at work, fast pace (3.5 mph), carrying light objects (< 25 lbs)	occupation	4.7	moderate	t	f	579
623	Walking at work, downstairs, carrying objects (25-49 lbs)	occupation	5.0	moderate	t	t	580
624	Walking at work, downstairs, carrying objects (50-74 lbs)	occupation	6.5	vigorous	t	t	581
625	Walking at work, downstairs, carrying objects (75-99 lbs)	occupation	7.5	vigorous	t	t	582
626	Walking at work, downstairs, carrying objects (≥100 lbs)	occupation	8.5	vigorous	t	t	583
627	Walking, gathering things at work, ready to leave	occupation	3.0	moderate	f	f	584
628	Walking at work, pushing a wheelchair	occupation	3.5	moderate	f	f	585
629	Walking at work, for pleasure, on break	occupation	3.5	moderate	f	f	586
630	Carrying medium loads up stairs, moving boxes (25-49 lbs)	occupation	8.0	vigorous	t	t	587
631	Carrying heavy loads (e.g. bricks, tools)	occupation	8.0	vigorous	t	t	588
632	Loading and unloading a truck, standing	occupation	6.5	vigorous	t	t	589
633	Using heavy power tools (e.g. jackhammers, drills)	occupation	6.2	vigorous	t	t	590
634	Using heavy tools (e.g. shovel, pick, tunnel bar)	occupation	8.0	vigorous	t	t	591
635	Shoveling, medium effort (less than 10 lbs/min)	occupation	5.0	moderate	f	f	592
636	Shoveling, high effort (10 to 15 lbs/min)	occupation	6.5	vigorous	t	f	593
637	Shoveling, digging deep, high effort (more than 16 lbs/min)	occupation	8.8	vigorous	t	t	594
638	Shoveling, digging ditches	occupation	7.7	vigorous	t	t	595
639	Working in a bakery, low effort	occupation	2.0	light	f	f	596
640	Working in bakery, medium effort	occupation	4.0	moderate	f	f	597
641	Building road, driving heavy machinery	occupation	6.0	vigorous	f	f	598
642	Building road, directing traffic, standing	occupation	2.0	light	f	f	599
643	Carpentry, low effort	occupation	2.5	light	f	f	600
644	Carpentry, medium effort	occupation	4.2	moderate	f	f	601
645	Carpentry, high effort	occupation	7.0	vigorous	t	f	602
646	Chef, cooking	occupation	2.5	light	f	f	603
647	Child care, sitting	occupation	2.0	light	f	f	604
648	Child care, standing	occupation	3.0	moderate	f	f	605
649	Child care, walking or running with children, medium effort	occupation	3.5	moderate	t	f	606
650	Child care, walking or running with children, high effort	occupation	5.7	moderate	t	f	607
651	Coal mining, drilling coal and rock	occupation	5.2	moderate	t	f	608
652	Coal mining, erecting supports	occupation	5.0	moderate	f	f	609
653	Coal mining, shoveling coal	occupation	6.2	vigorous	t	t	610
654	Coal mining, general	occupation	5.5	moderate	t	f	611
655	Commercial fishing, low effort	occupation	3.5	moderate	f	f	612
656	Commercial fishing, medium effort	occupation	5.0	moderate	f	f	613
657	Commercial fishing, high effort	occupation	7.0	vigorous	f	f	614
658	Construction work, outside (e.g. remodeling, building structures, roofing)	occupation	4.0	moderate	t	f	615
659	Custodial work, low effort (e.g. cleaning, dusting, vacuuming)	occupation	2.2	light	f	f	616
660	Custodial work, medium effort (e.g. electric buffer, moping, taking out trash)	occupation	3.7	moderate	f	f	617
661	Driving delivery truck, taxi, bus	occupation	2.0	light	f	f	618
662	Electrical work (e.g. hooking up wires, tapping, splicing)	occupation	3.2	moderate	f	f	619
663	Engineering (e.g. mechanical or electrical)	occupation	1.8	light	f	f	620
664	Farming, low effort (e.g. preparing animal feed, cleaning animal sheds)	occupation	2.0	light	f	f	621
665	Farming, medium effort (e.g. shoveling grain, spreading manure, harvesting crops)	occupation	4.7	moderate	t	t	622
666	Farming, high effort (e.g. baling hay, cleaning barn)	occupation	7.7	vigorous	t	t	623
667	Farming, caring for animals (e.g. grooming, medical care, shearing, branding)	occupation	4.5	moderate	f	f	624
668	Farming, driving (e.g. tractor, harvester)	occupation	2.7	light	f	f	625
669	Farming, feeding cattle or horses	occupation	4.2	moderate	f	f	626
670	Farming, feeding small animals	occupation	3.5	moderate	f	f	627
671	Farming, hauling water	occupation	4.2	moderate	t	t	628
672	Farming, milking by hand, medium effort	occupation	3.5	moderate	t	f	629
673	Farming, milking by machine, low effort	occupation	1.3	light	f	f	630
674	Farming, milling grain	occupation	3.7	moderate	f	f	631
675	Farming, planting rice	occupation	3.7	moderate	f	f	632
676	Fire fighter, rescuing victims, using pike pole	occupation	6.7	vigorous	t	f	633
677	Fire fighter, raising/climbing ladder, with full gear	occupation	8.0	vigorous	t	t	634
678	Fire fighter, simulated fire supression, with full gear	occupation	8.0	vigorous	t	t	635
679	Fire fighter, hauling hoses, carrying equipment, breaking down walls, with full gear	occupation	9.0	vigorous	t	t	636
680	Fire fighter, general	occupation	8.0	vigorous	t	t	637
681	Flight attendant, working on an airplane	occupation	3.0	moderate	f	f	638
682	Forestry, ax chopping, medium effort (19 blows/min)	occupation	5.0	moderate	t	t	639
683	Forestry, ax chopping, high effort (35 blows/min)	occupation	8.0	vigorous	t	t	640
684	Forestry, ax chopping, very high effort (51 blows/min)	occupation	17.5	vigorous	t	t	641
685	Forestry, medium effort (e.g. sawing wood with power saw, weeding, hoeing)	occupation	4.5	moderate	t	t	642
686	Forestry, high effort (e.g. felling tress, sawing wood by hand, carrying logs)	occupation	8.0	vigorous	t	t	643
687	Furriery	occupation	4.5	moderate	f	f	644
688	Garbage collector, walking, dumping bins in truck	occupation	4.0	moderate	t	f	645
689	Hairstylist (hairdresser)	occupation	1.8	light	f	f	646
690	Horse grooming (e.g. cleaning stalls, brushing, exercising horses)	occupation	7.2	vigorous	f	f	647
691	Horse care, general (e.g. feeding, watering, implied walking and lifting loads)	occupation	4.2	moderate	t	f	648
692	Horse racing, walking	occupation	3.7	moderate	f	f	649
693	Horse racing, trotting	occupation	5.7	moderate	f	f	650
694	Horse racing, galloping	occupation	7.2	vigorous	f	f	651
695	Hotel housekeeper, making beds, cleaning bathrooms, pushing cart	occupation	4.0	moderate	f	f	652
696	Housekeeper, kitchen work	occupation	3.0	moderate	f	f	653
697	Landscaping, doing yard work	occupation	4.0	moderate	f	f	654
698	Working in a laundromat	occupation	3.2	moderate	f	f	655
699	Locksmithing	occupation	3.0	moderate	f	f	656
701	Manicurist	occupation	1.8	light	f	f	657
702	Manual labor, general, low effort	occupation	2.7	light	f	f	658
703	Manual labor, general, medium effort	occupation	4.5	moderate	t	t	659
704	Manual labor, general , high effort	occupation	6.5	vigorous	t	t	660
705	Masonry, concrete, low effort	occupation	2.5	light	f	f	661
706	Masonry, concrete, medium effort	occupation	4.2	moderate	f	f	662
707	Massage therapy, standing	occupation	4.0	moderate	t	f	663
708	Moving, carrying or pushing heavy objects (75 lbs or more)	occupation	7.5	vigorous	t	t	664
709	Operating heavy duty equipment, automated	occupation	2.5	light	f	f	665
710	Operating machine tool, low to medium effort (e.g. machine fitter, lathe, welding working sheet metal)	occupation	3.0	moderate	f	f	666
711	Operating machine tool, punch press, medium effort	occupation	5.0	moderate	f	f	667
712	Working in an orange grove, picking fruit	occupation	4.5	moderate	f	f	668
713	Painter, painting house or furniture, medium effort	occupation	3.2	moderate	f	f	669
714	Plumbing	occupation	3.0	moderate	f	f	670
715	Police work, driving a squad car	occupation	2.5	light	f	f	671
716	Police work, riding in a squad car	occupation	1.3	light	f	f	672
717	Police work, directing traffic	occupation	2.5	light	f	f	673
718	Police work, making an arrest	occupation	4.0	moderate	f	f	674
719	Postal carrier, delivering mail, walking	occupation	2.2	light	f	f	675
720	Printing, standing	occupation	2.0	light	f	f	676
721	Property manager	occupation	1.8	light	f	f	677
722	Shoe repair, general (cobbler)	occupation	2.0	light	f	f	678
723	Skindiving or scubadiving, Navy Seal (frogman)	occupation	12.0	vigorous	f	f	679
724	Working in a steel mill, medium effort (e.g. fettling, forging, tipping molds)	occupation	5.2	moderate	f	f	680
725	Working in a steel mill, high effort (e.g. rolling, removing slag, tending furnace)	occupation	8.3	vigorous	f	f	681
726	Tailoring, cutting fabric	occupation	2.2	light	f	f	682
727	Tailoring, hand sewing	occupation	1.8	light	f	f	683
728	Tailoring, machine sewing	occupation	2.5	light	f	f	684
729	Tailoring, pressing	occupation	3.5	moderate	f	f	685
730	Tailoring, weaving, low effort	occupation	2.0	light	f	f	686
731	Tailoring, weaving, medium effort	occupation	4.0	moderate	f	f	687
732	Tailoring, general	occupation	2.5	light	f	f	688
733	Teaching PE (physical education), non-sport play	occupation	4.0	moderate	t	f	689
734	Teaching PE (physical education), participating in the class	occupation	6.5	vigorous	t	t	690
735	Theater work (e.g. acting, working backstage, scene shop)	occupation	3.0	moderate	f	f	691
736	Working at an active workstation, walking (e.g. treadmill desk)	occupation	2.2	light	t	t	692
738	Shopping, standing or walking (e.g. department store)	other	2.2	light	f	f	693
739	Sitting in class (e.g. note-taking, class discussion)	other	1.8	light	f	f	694
740	Reading, sitting	other	1.3	light	f	f	695
741	Studying, sitting (e.g. reading, writing)	other	1.3	light	f	f	696
742	Talking or talking on the phone, sitting	other	1.5	light	f	f	697
743	Texting on cell phone, sitting	other	1.5	light	f	f	698
744	Laughing, sitting	other	1.0	light	f	f	699
745	Writing or typing, sitting (desk work)	other	1.3	light	f	f	700
746	Watching sports, sitting at a sporting event	other	1.5	light	f	f	701
747	Playing cards, sitting	other	1.5	light	f	f	702
748	Playing board game, sitting	other	1.5	light	f	f	703
749	Playing chess, sitting	other	1.5	light	f	f	704
750	Playing video games, sitting	other	1.0	light	f	f	705
751	Standing quietly (e.g. standing in a line)	other	1.3	light	f	f	706
752	Making arts and crafts, sitting, low effort	other	1.8	light	f	f	707
753	Making arts and crafts, sitting, medium effort	other	3.0	moderate	f	f	708
754	Making arts and crafts, standing, low effort	other	2.5	light	f	f	709
755	Making arts and crafts, standing, medium effort	other	3.2	moderate	f	f	710
756	Making arts and crafts, standing, high effort	other	3.5	moderate	t	f	711
757	Drawing, standing	other	1.8	light	f	f	712
758	Writing, standing	other	1.8	light	f	f	713
759	Painting, standing	other	1.8	light	f	f	714
760	Using copier, standing	other	1.5	light	f	f	715
761	Reading, standing	other	1.8	light	f	f	716
762	Talking or talking on the phone, standing	other	1.8	light	f	f	717
763	Texting on cell phone, standing	other	1.8	light	f	f	718
764	Standing, general	other	2.5	light	f	f	719
765	Driving, car or pickup truck	other	2.5	light	f	f	720
766	Driving, heavy truck, tractor, bus	other	2.5	light	f	f	721
767	Riding, in a car or truck	other	1.3	light	f	f	722
768	Riding, in a bus or train	other	1.3	light	f	f	723
769	Driving, motorcycle or motor scooter	other	3.5	moderate	f	f	724
770	Flying airplane	other	1.8	light	f	f	725
771	Flying helicopter	other	1.8	light	f	f	726
772	Eating, sitting	other	1.5	light	f	f	727
773	Eating, standing	other	2.0	light	f	f	728
774	Eating and talking, standing	other	2.0	light	f	f	729
775	Meditating	other	1.0	light	f	f	730
776	Attending religious service, sitting quietly	other	1.3	light	f	f	731
777	Attending religious service, sitting, talking or singing	other	1.8	light	f	f	732
778	Attending religious service, standing quietly	other	1.3	light	f	f	733
779	Attending religious service, standing, talking	other	1.8	light	f	f	734
780	Attending religious service, standing, singing	other	2.0	light	f	f	735
781	Attending religious service, kneeling (praying)	other	1.3	light	f	f	736
783	Spiritual dancing at religious service (e.g. praise dancing)	other	5.0	moderate	t	t	737
784	Walk/stand combination at religious service (e.g. church usher)	other	2.0	light	f	f	738
808	Marching band, drum major, walking	other	3.5	moderate	f	f	739
809	Marching band, playing an instrument, walking, fast pace	other	5.5	moderate	t	t	740
810	Marching band, twirling baton, walking, medium pace	other	4.0	moderate	f	f	741
796	Playing music, accordion, sitting	other	1.8	light	f	f	742
797	Playing music, cello, sitting	other	2.2	light	f	f	743
798	Playing music, conducting, standing	other	2.2	light	f	f	744
799	Playing music, double bass, standing	other	2.5	light	f	f	745
800	Playing music, drums, sitting	other	3.7	moderate	t	f	746
801	Playing music, bongo drums, sitting	other	3.0	moderate	t	f	747
802	Playing music, conga drums, sitting	other	3.0	moderate	t	f	748
803	Playing music, benbe drums, sitting	other	3.0	moderate	t	f	749
804	Playing music, flute, sitting	other	2.0	light	f	f	750
805	Playing music, guitar, classical or folk, sitting	other	2.0	light	f	f	751
806	Playing music, guitar, rock, standing	other	3.0	moderate	f	f	752
807	Playing music, horn, standing	other	1.8	light	f	f	753
811	Playing music, organ, sitting	other	2.0	light	f	f	754
812	Playing music, piano, sitting	other	2.2	light	f	f	755
813	Playing music, trombone, standing	other	3.5	moderate	f	f	756
814	Playing music, trumpet, standing	other	1.8	light	f	f	757
815	Playing music, violin, sitting	other	2.5	light	f	f	758
816	Playing music, woodwind, sitting	other	1.8	light	f	f	759
817	Playing music, general	other	2.0	light	f	f	760
831	Sitting quietly, general	other	1.3	light	f	f	761
832	Sitting quietly, fidgeting hands	other	1.5	light	f	f	762
833	Sitting quietly, fidgeting feet	other	1.8	light	f	f	763
834	Sitting quietly, listening to music or watching a movie in a theater	other	1.5	light	f	f	764
835	Sitting quietly, at a desk, resting head in hands	other	1.3	light	f	f	765
836	Standing, fidgeting	other	1.8	light	f	f	766
837	Sleeping	other	1.0	light	f	f	767
838	Watching TV (television), sitting quietly	other	1.3	light	f	f	768
839	Watching TV (television), lying quietly	other	1.0	light	f	f	769
840	Lying quietly (e.g. lying in bed awake, listening to music)	other	1.3	light	f	f	770
841	Loading or unloading a car	other	3.5	moderate	t	t	771
842	Taking a bath, sitting	other	1.5	light	f	f	772
843	Showering or toweling off, standing	other	2.0	light	f	f	773
844	Grooming, sitting or standing (e.g. shaving, brushing teeth, washing hands, putting on make-up)	other	2.0	light	f	f	774
826	Standing, low effort (e.g. pumping gas, changing a light bulb)	home	2.0	light	f	f	775
827	Standing, medium effort (e.g. packing/unpacking boxes, occasional lifting of household items)	home	3.5	moderate	t	f	776
828	Walking around the house, medium effort (e.g. readying to leave, locking doors, closing windows)	home	3.5	moderate	f	f	777
829	Polishing floors, walking slowly, using machine	home	4.5	moderate	f	f	778
830	Wrapping presents, sitting	home	1.3	light	f	f	779
\.
