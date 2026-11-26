import test from "node:test";
import assert from "node:assert/strict";
import {resolveQuestionRoute} from "../src/ui/question-center-screen.js";

test("question center routes yarn count questions",()=>assert.equal(resolveQuestionRoute("30 Ne iplik numarası kaç tex?"),"count"));
test("question center routes drafting questions",()=>assert.equal(resolveQuestionRoute("Fitil ve iplik arasında toplam çekim kaç olmalı?"),"draft"));
test("question center routes twist questions",()=>assert.equal(resolveQuestionRoute("Büküm TPM ile iğ devri RPM ilişkisi"),"twist"));
test("question center routes production questions",()=>assert.equal(resolveQuestionRoute("Saatlik üretim kg/saat hesabı"),"production"));
test("question center leaves unknown topics unclassified",()=>assert.equal(resolveQuestionRoute("Merhaba, nasılsın?"),null));
