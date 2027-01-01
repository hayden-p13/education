# Tokens to Agents (working name; LLMs and language): full course, one-page outline

The concept map for the full course (reader: the AI engineer in `AGENTS.md`). It is not the spec: sections, widgets and questions come later. Lessons are 20 to 30 minutes, and none depends on a later one. **(A)** marks an optional advanced lesson. LA = Grids to Gradients, CV = Pixels to Worlds, HPC = From SISD to Silicon.

**The ML prerequisite.** A full ML course (`ml-dl`) is being outlined in parallel; its detailed lessons come later. Until then, lesson 00 is a skippable refresher of what this course needs from it (softmax, cross-entropy, a gradient step, residual connections, normalization, overfitting), and later lessons recall each idea at first use. When the ML lessons exist, lesson 00 turns into links to them. Backprop: LA 15B.

## Part 0: Start
- **00 The ML you need.** The refresher above, on a tiny text classifier.

## Part 1: Language as numbers (NLP)
- **01 The map.** Text in, scores for the next piece out, and how the parts of the course fit.
- **02 Tokens.** Byte-pair encoding, and what tokenization breaks.
- **03 Predicting the next token.** Counts, perplexity, and why counting runs out of data.
- **04 Embeddings.** Meaning from context, word2vec, cosine and its traps. LA 06, 13.
- **05 Recurrent networks, and why they forgot.** One fixed-size state, vanishing gradients, LSTMs, translation's bottleneck. LA 10B.

## Part 2: Attention and transformers
- **06 Attention.** Queries, keys, values, the causal mask. LA 06; CV 04.2 has the image version.
- **07 The transformer block.** Heads, MLP, residual stream, normalization, parameter and compute counts.
- **08 Position.** Why attention ignores order, and rotary embeddings. LA 08.
- **09 From scores to text.** Greedy, temperature, top-p, constrained output.
- **10 Modern architecture choices.** Long-context attention variants, mixture of experts, what changed since the original transformer.
- **10A Beyond attention (A).** State-space and hybrid models.

## Part 3: Pretraining
- **11 Data.** Where text comes from, filtering, deduplication, contamination.
- **12 Scaling.** Scaling laws, compute budgets, choosing model and data size.
- **13 Training at scale.** Mixed precision, parallelism strategies, memory. LA 17; HPC 05, 09.
- **13A Optimizers and stability at scale (A).**

## Part 4: Post-training
- **14 Fine-tuning and LoRA.** When to tune, what low-rank updates change. LA 13.
- **15 From base model to assistant.** Instruction data, preference tuning, RLHF, DPO.
- **16 Reasoning models.** Chain of thought, reinforcement learning with checkable rewards, test-time compute.
- **16A Policy gradients, PPO and GRPO (A).**

## Part 5: Inference
- **17 The cost of a token.** Prefill, decode, the KV cache, grouped-query attention, memory bandwidth. HPC flash deep dive.
- **18 Serving.** Continuous batching, paged caches, prompt caching, speculative decoding.
- **19 Smaller and cheaper.** Quantization and distillation. LA 17.

## Part 6: Building systems
- **20 Context and prompting.** What goes in the window, long-context failures, structured output.
- **21 Retrieval.** Chunking, keyword and vector search, reranking, measuring RAG. LA A1.
- **22 Tools and agents.** Tool calls, the loop, memory, when not to use an agent.

## Part 7: Trust
- **23 Evaluation.** Task-specific sets, judges and their biases, variance, leakage.
- **24 Hallucination and calibration.** Why it happens, how to measure and reduce it.
- **25 Safety and security.** Jailbreaks, prompt injection, permissions for agents.
- **25A Interpretability (A).** Probes, circuits, sparse autoencoders.
- **26 Case study: an assistant over shelf-audit data.** Retrieval, tools, evaluation and cost together.

**Beyond text** is taught in CV 09 (vision-language models) and CV 10C (sequence generation). This course links there instead of repeating them.
