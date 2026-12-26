"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { fridge, recipes } from "@/config/foods";
import { useGame } from "@/store/game";
import { endActivity, startActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { eat } from "@/systems/routines";
import { Dish } from "../Dish";
import { Window } from "../Window";

export function Fridge() {
  const hunger = useGame((s) => s.needs.hunger);
  return (
    <Window title="The fridge" className="w-fridge">
      <div className="fridge">
        <div className="fridge-in">
          <i className="fridge-light" aria-hidden="true" />
          {[fridge.slice(0, 3), fridge.slice(3)].map((row, n) => <div key={n} className="fridge-shelf">{row.map((f) => <button key={f.id} onClick={() => eat(f)}><Dish id={f.id} /><b>{f.name}</b></button>)}{n === 1 && <span className="leftovers" aria-hidden="true"><Dish id="dabba" /></span>}</div>)}
          <div className="crisper" aria-hidden="true"><span>sabzi. nobody opens this.</span></div>
        </div>
        <div className="fridge-door"><p className="magnet">{hunger > 82 ? "Already full... but who's counting?" : "What are we having?"}</p><div className="rack" aria-hidden="true"><Dish id="bottles" /></div><div className="rack" aria-hidden="true"><Dish id="jars" /></div></div>
      </div>
    </Window>
  );
}

type Recipe = (typeof recipes)[number];

export function Cook() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  useEffect(() => {
    startActivity({ id: "cook", pose: "cook", prop: "pan", face: "happy", locked: true, cam: { yaw: -2.55, pitch: 0.3, dist: 3.3 } });
    return () => { if (useGame.getState().activity?.id === "cook") endActivity(true); };
  }, []);
  return (
    <Window title="Recipe diary" className="w-cook" clear>
      {recipe ? <Timing recipe={recipe} /> : <><p className="lead">Pick one. Then stop the needle in the red.</p><div className="recipes">{recipes.map((r) => <button key={r.id} onClick={() => { sfx("select"); setRecipe(r); }}><Dish id={r.id} /><b>{r.name}</b><small>{r.steps.length} steps</small></button>)}</div></>}
    </Window>
  );
}

function Timing({ recipe }: { recipe: Recipe }) {
  const [step, setStep] = useState(0), [score, setScore] = useState(0), [last, setLast] = useState("");
  const needle = useRef<HTMLElement>(null), pos = useRef(0), start = useRef(0);
  const zone = [38, 60, 30][step % 3], size = 22 - step * 3, done = step >= recipe.steps.length;
  useEffect(() => {
    if (done) return;
    start.current = performance.now();
    let id = 0;
    const loop = (t: number) => { const u = ((t - start.current) / (1500 - step * 260)) % 2; pos.current = (u < 1 ? u : 2 - u) * 100; if (needle.current) needle.current.style.left = `${pos.current}%`; id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [step, done]);
  const stop = useCallback(() => {
    const hit = pos.current >= zone && pos.current <= zone + size;
    sfx(hit ? "collect" : "sizzle");
    setLast(hit ? "Perfect!" : "Oops, a bit off"); setScore((s) => s + (hit ? 1 : 0)); setStep((s) => s + 1);
  }, [zone, size]);
  const total = recipe.steps.length;
  if (done) {
    const g = useGame.getState(), good = score >= 2;
    const serve = () => { g.unlock(score ? "chef" : "burnt"); eat({ ...recipe, fill: Math.round(recipe.fill * (0.4 + (0.6 * score) / total)), line: good ? recipe.line : score ? "a little crispy. a lot of character." : "carbon. I made carbon." }); };
    return <div className="cook"><span className={`cook-dish ${score ? "" : "is-burnt"}`}><Dish id={recipe.id} /></span><h2>{good ? "Chef's kiss" : score ? "Edible!" : "It's... rustic"}</h2><p>{score} of {total} steps nailed</p><button className="btn btn-pink" onClick={serve} autoFocus>Eat it</button></div>;
  }
  return (
    <div className="cook">
      <span className="cook-dish"><Dish id={recipe.id} /></span>
      <h2>{recipe.steps[step]}</h2>
      <div className="meter"><i style={{ left: `${zone}%`, width: `${size}%` }} /><b ref={needle} /></div>
      <button className="btn btn-pink btn-big" onClick={stop} autoFocus>Now!</button>
      <p className="cook-last" aria-live="polite">{last || `Step ${step + 1} of ${total}`}</p>
    </div>
  );
}
