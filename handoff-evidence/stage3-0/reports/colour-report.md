# Hard-coded colour report (stage 3-0, read-only)

Source: `src/App.jsx`, 26,902 lines, sha256 `e992d799d625a2b2…`. 291 top-level components. Frozen diagram-engine region: lines 17202–20157 (analysed, never to be edited).

## Totals by audience

| audience | hex literals | T.* uses | S.* uses | neutral | success-green | brand-dark-green | error-red | warning-amber | ai-purple | info-blue | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| student-facing | 728 | 714 | 554 | 112 | 97 | 4 | 75 | 152 | 77 | 45 | 166 |
| shell/ui | 36 | 47 | 61 | 4 | 10 | 2 | 5 | 8 | 5 | 0 | 2 |
| frozen-diagram-engine | 362 | 91 | 60 | 11 | 33 | 0 | 66 | 70 | 28 | 16 | 138 |
| admin | 69 | 20 | 65 | 13 | 9 | 2 | 11 | 8 | 16 | 6 | 4 |
| auth/landing | 11 | 43 | 30 | 0 | 3 | 0 | 4 | 4 | 0 | 0 | 0 |
| data/config (non-component) | 1076 | 39 | 0 | 68 | 89 | 20 | 100 | 145 | 110 | 83 | 461 |
| module-level | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Reading guide: **neutral / success / error / warning** literals are intended to stay as they are (semantic or neutral). **brand-dark-green**, **ai-purple** and **other** literals in student-facing components are the ones that bypass the token system and may need per-site handling in 3c–3e.

## Student-facing components with the most hard-coded colours

| component | lines | hex | rgba() | T.* | S.* | brand-green | ai-purple | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| AIDashboard | 24434–24622 | 35 | 16 | 18 | 25 | 1 | 6 | 0 |
| DNAHelixModel | 11598–11900 | 31 | 0 | 0 | 0 | 0 | 1 | 10 |
| BiotechnologyApplicationsModel | 14250–14453 | 30 | 0 | 0 | 0 | 0 | 5 | 8 |
| OrganismsPopulationsModel | 14454–14627 | 29 | 0 | 0 | 0 | 0 | 1 | 12 |
| BiodiversityConservationModel | 14802–14974 | 29 | 0 | 0 | 0 | 0 | 3 | 8 |
| EcosystemModel | 14628–14801 | 27 | 0 | 0 | 0 | 0 | 2 | 10 |
| PlantCellModel | 11344–11597 | 23 | 0 | 0 | 0 | 0 | 1 | 10 |
| BiotechnologyPrinciplesModel | 14092–14249 | 20 | 0 | 0 | 0 | 0 | 2 | 7 |
| MicrobesHumanWelfareModel | 13936–14091 | 17 | 0 | 0 | 0 | 0 | 0 | 9 |
| AnimalKingdomModel | 12074–12182 | 15 | 0 | 0 | 0 | 0 | 2 | 3 |
| CommunityForum | 25149–25355 | 15 | 5 | 54 | 50 | 0 | 8 | 0 |
| CellCycleModel | 12524–12621 | 14 | 0 | 0 | 0 | 1 | 3 | 1 |
| PlantGrowthModel | 12622–12717 | 14 | 0 | 0 | 0 | 0 | 2 | 5 |
| ImmuneSystemModel | 13507–13605 | 14 | 0 | 0 | 0 | 0 | 2 | 8 |
| PlantRespirationModel | 13606–13719 | 14 | 0 | 0 | 0 | 0 | 1 | 6 |
| AnimalTissueModel | 12335–12432 | 13 | 0 | 0 | 0 | 0 | 0 | 3 |
| RespiratorySystemModel | 12718–12808 | 13 | 0 | 0 | 0 | 0 | 0 | 6 |
| EndocrineSystemModel | 13078–13149 | 13 | 0 | 0 | 0 | 0 | 1 | 6 |
| ReproductiveHealthModel | 13324–13412 | 13 | 0 | 0 | 0 | 0 | 2 | 4 |
| EvolutionModel | 13413–13506 | 13 | 0 | 0 | 0 | 0 | 1 | 4 |
| HumanReproductionModel | 13720–13812 | 13 | 0 | 0 | 0 | 0 | 2 | 6 |
| NeetAnalyzer | 17030–17120 | 13 | 10 | 13 | 15 | 0 | 1 | 0 |
| PlantKingdomModel | 11995–12073 | 12 | 0 | 0 | 0 | 0 | 1 | 5 |
| FloweringPlantMorphologyModel | 12183–12276 | 12 | 0 | 0 | 0 | 0 | 2 | 3 |
| MusculoskeletalModel | 13150–13237 | 12 | 0 | 0 | 0 | 0 | 0 | 2 |
| ProgressView | 20424–20557 | 12 | 0 | 17 | 21 | 0 | 0 | 0 |
| AITestCreator | 24258–24433 | 12 | 3 | 25 | 22 | 0 | 0 | 0 |
| CirculationModel | 12809–12889 | 11 | 0 | 0 | 0 | 0 | 1 | 1 |
| NeuronModel | 12972–13077 | 11 | 0 | 0 | 0 | 0 | 2 | 3 |
| FlowerReproductionModel | 13238–13323 | 11 | 0 | 0 | 0 | 0 | 1 | 5 |
| InheritanceGeneticsModel | 13813–13935 | 11 | 0 | 0 | 0 | 0 | 0 | 1 |
| LeaderboardView | 24974–25076 | 11 | 5 | 15 | 8 | 0 | 0 | 0 |
| TaxonomyPyramidModel | 11901–11943 | 10 | 0 | 0 | 0 | 0 | 0 | 4 |
| PlantAnatomyModel | 12277–12334 | 10 | 0 | 0 | 0 | 0 | 2 | 4 |
| BiomoleculeModel | 12433–12523 | 10 | 0 | 0 | 0 | 0 | 2 | 2 |
| NephronModel | 12890–12971 | 10 | 0 | 0 | 0 | 0 | 2 | 3 |
| ChloroplastModel | 11171–11343 | 9 | 0 | 0 | 0 | 0 | 0 | 3 |
| FiveKingdomModel | 11944–11994 | 9 | 0 | 0 | 0 | 0 | 1 | 1 |
| StudyPlanner | 16837–16936 | 9 | 0 | 17 | 20 | 0 | 0 | 0 |
| FlashcardSystem | 25356–25511 | 9 | 3 | 35 | 31 | 0 | 0 | 0 |
| Biology3DViewer | 15289–15528 | 8 | 9 | 15 | 29 | 0 | 0 | 3 |
| AITutor | 23794–24099 | 8 | 1 | 46 | 26 | 0 | 6 | 0 |
| QuickRevision | 25605–25740 | 8 | 1 | 19 | 20 | 0 | 1 | 0 |
| LiveClasses | 25741–25813 | 8 | 3 | 14 | 10 | 0 | 0 | 0 |
| KcetAnalyzer | 16937–17029 | 7 | 4 | 17 | 17 | 0 | 0 | 0 |

(72 student-facing components contain at least one hex literal; top 45 shown, full list in `colour-report.json`.)

## Token (`T.*`) usage across student-facing + shell components

`textFaint`=139, `g600`=135, `g400`=87, `border`=69, `textLight`=43, `g50`=43, `text`=42, `textMid`=42, `g25`=35, `g700`=33, `amber`=17, `red`=15, `g100`=11, `g200`=11, `purple`=10, `g500`=8, `g800`=7, `surface`=6, `sky`=3, `g300`=2, `blue`=1, `green`=1, `g900`=1

## Largest non-component data/config blocks with colours (e.g. Virtual Lab configs — not restyled by token changes)

| block | lines | hex |
|---|---:|---:|
| VISUALIZER_CONFIGS | 2860–9589 | 922 |
| AS | 20978–21023 | 40 |
| T | 1094–1105 | 23 |
| A | 20965–20977 | 21 |
| BV | 26356–26365 | 17 |
| S | 1106–1150 | 12 |
| XP_LEVELS | 24850–24857 | 10 |
| CONCEPT_MASTERIES | 23740–23750 | 8 |

## Purple (AI accent) sites to remap in UI-1 only — 69 hex-literal lines + 10 `T.purple` lines (student-facing/shell)

CommunityForum: 8, BiotechnologyApplicationsModel: 5, AIDashboard: 4, CellCycleModel: 3, BiodiversityConservationModel: 3, AITutor: 3, AnimalKingdomModel: 2, FloweringPlantMorphologyModel: 2, PlantAnatomyModel: 2, BiomoleculeModel: 2, PlantGrowthModel: 2, NephronModel: 2, NeuronModel: 2, ReproductiveHealthModel: 2, ImmuneSystemModel: 2, HumanReproductionModel: 2, BiotechnologyPrinciplesModel: 2, EcosystemModel: 2, PYQCenter: 2, QuestionsView: 2, WeeklyChallenges: 2, MemoryGame: 2, QuickRevision: 2, RewardsStore: 2, CurrentShell: 2, PlantCellModel: 1, DNAHelixModel: 1, FiveKingdomModel: 1, PlantKingdomModel: 1, CirculationModel: 1, EndocrineSystemModel: 1, FlowerReproductionModel: 1, EvolutionModel: 1, PlantRespirationModel: 1, OrganismsPopulationsModel: 1, NeetAnalyzer: 1, FloatingAIButton: 1, SidebarWithAI: 1, ProgressView: 1, FlashcardSystem: 1

## `T.*` + hex-alpha concatenation sites (6) — these break if a token becomes `var(...)`

- line 9661 · ControlBar (student-facing) · `${T.g400}55` · `<button className="viz-btn" onClick={onPlayPause} style={{ ...S.btn, ...S.btnPrimary, padding: "7px `
- line 9667 · ControlBar (student-facing) · `${T.g400}55` · `style={{ ...S.btn, ...S.btnSm, background: speed === s ? `linear-gradient(135deg, ${T.g500}, ${T.g60`
- line 10302 · GuidedLearningCard (student-facing) · `${T.g400}55` · `style={{ ...S.btn, ...S.btnSm, ...S.btnPrimary, boxShadow: `0 2px 8px ${T.g400}55` }}>`
- line 15488 · Biology3DViewer (student-facing) · `${T.g400}55` · `<button className="viz-btn" onClick={() => setPlaying(p => !p)} style={{ ...S.btn, ...S.btnPrimary, `
- line 15494 · Biology3DViewer (student-facing) · `${T.g400}55` · `style={{ ...S.btn, ...S.btnSm, background: speed === s ? `linear-gradient(135deg, ${T.g500}, ${T.g60`
- line 15571 · Visualizer (student-facing) · `${T.g400}66` · `borderRadius: 8, boxShadow: `0 2px 8px ${T.g400}66`,`

## Notes
- Buckets are keyed on exact hex values (see `BUCKETS` in `colour_report.py`); anything not listed is `other` and needs a human decision.
- Semantic review caveat: the same green can mean *brand* or *correct answer*. The report counts literals; it cannot tell intent. Per-site review happens in the stage that touches the component.
- `rgba()` literals (shadows/overlays) are counted but not bucketed.