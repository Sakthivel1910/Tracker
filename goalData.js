window.GOAL_PHASES = [
  {
    id: "p1",
    short: "P1",
    title: "PHASE 1 — Programming Fundamentals",
    sections: [
      {
        num: "1",
        title: "1. C# Fundamentals",
        items: [
          "Variables and Data Types", "Operators", "Conditional Statements", "Loops",
          "Functions and Methods", "Arrays", "Strings", "Classes and Objects",
          "Constructors", "Access Modifiers", "Properties", "Static Classes and Methods",
          "Structures", "Enumerations", "Exception Handling", "Value Types and Reference Types",
          "Stack and Heap Fundamentals", "Debugging"
        ]
      },
      {
        num: "2",
        title: "2. Object-Oriented Programming",
        items: [
          "Encapsulation", "Inheritance", "Polymorphism", "Abstraction",
          "Interfaces", "Abstract Classes", "Method Overloading", "Method Overriding",
          "Composition", "Aggregation", "Composition over Inheritance"
        ]
      },
      {
        num: "3",
        title: "3. Advanced C# Programming",
        items: [
          "Delegates", "Events", "Actions and Func", "Lambda Expressions",
          "Generics", "Extension Methods", "LINQ", "Attributes",
          "Reflection", "Serialization", "Dependency Injection", "Asynchronous Programming",
          "Async and Await", "Tasks", "Cancellation Tokens", "Multithreading",
          "Thread Safety", "Locks and Synchronisation", "Managed and Unmanaged Memory",
          "Garbage Collection", "Boxing and Unboxing", "IDisposable", "Unsafe Code Fundamentals"
        ]
      }
    ],
    project: "Create a reusable C# inventory, health, damage and save system."
  },
  {
    id: "p2",
    short: "P2",
    title: "PHASE 2 — Computer Science Fundamentals",
    sections: [
      {
        num: "4",
        title: "4. Data Structures",
        items: [
          "Arrays", "Lists", "Linked Lists", "Dictionaries", "Hash Tables",
          "HashSets", "Stacks", "Queues", "Priority Queues", "Circular Buffers",
          "Trees", "Binary Trees", "Heaps", "Graphs", "Quadtrees", "Octrees", "Spatial Hashing"
        ]
      },
      {
        num: "5",
        title: "5. Algorithms",
        items: [
          "Time Complexity", "Space Complexity", "Big O Notation", "Searching Algorithms",
          "Sorting Algorithms", "Recursion", "Breadth-First Search", "Depth-First Search",
          "Dijkstra's Algorithm", "A* Pathfinding", "Greedy Algorithms", "Dynamic Programming",
          "Graph Traversal", "Spatial Partitioning Algorithms", "Algorithm Optimisation"
        ]
      },
      {
        num: "6",
        title: "6. Mathematics for Game Development",
        items: [
          "Algebra", "Trigonometry", "Geometry", "Linear Algebra",
          "Vector2 and Vector3", "Vector Normalisation", "Dot Product", "Cross Product",
          "Matrices", "Transformation Matrices", "Quaternions", "Euler Angles",
          "Coordinate Systems", "Local Space and World Space", "Lerp and Slerp",
          "Bezier Curves", "Splines", "Probability and Statistics",
          "Calculus Fundamentals", "Numerical Integration", "Random Number Generation",
          "Perlin Noise and Simplex Noise"
        ]
      }
    ],
    project: "Build an A* pathfinding system, procedural terrain generator and custom camera controller."
  },
  {
    id: "p3",
    short: "P3",
    title: "PHASE 3 — Software Engineering and Architecture",
    sections: [
      {
        num: "7",
        title: "7. Software Design Principles",
        items: [
          "SOLID Principles", "Single Responsibility Principle", "Open/Closed Principle",
          "Liskov Substitution Principle", "Interface Segregation Principle", "Dependency Inversion Principle",
          "DRY", "KISS", "YAGNI", "Separation of Concerns", "Loose Coupling",
          "High Cohesion", "Clean Code", "Code Refactoring", "API Design",
          "Error Handling Architecture", "Dependency Management"
        ]
      },
      {
        num: "8",
        title: "8. Game Programming Design Patterns",
        items: [
          "Singleton Pattern", "Factory Pattern", "Abstract Factory Pattern", "Observer Pattern",
          "State Pattern", "Strategy Pattern", "Command Pattern", "Object Pooling Pattern",
          "Component Pattern", "Prototype Pattern", "Builder Pattern", "Adapter Pattern",
          "Decorator Pattern", "Facade Pattern", "Mediator Pattern", "Flyweight Pattern",
          "Repository Pattern", "Service Locator", "Dependency Injection", "Event Bus Pattern",
          "Dirty Flag Pattern", "Double Buffer Pattern", "Update Method Pattern",
          "Game Loop Pattern", "Spatial Partition Pattern"
        ]
      },
      {
        num: "9",
        title: "9. Software Architecture",
        items: [
          "Modular Architecture", "Layered Architecture", "Clean Architecture", "Component-Based Architecture",
          "Event-Driven Architecture", "Data-Driven Architecture", "Data-Oriented Design",
          "Entity Component System", "MVC", "MVP", "MVVM",
          "Domain-Driven Design Fundamentals", "Plugin Architecture", "Configuration-Driven Systems",
          "System Dependencies", "Architecture Trade-off Analysis", "Maintainability",
          "Scalability", "Extensibility"
        ]
      }
    ],
    project: "Build a modular Unity game framework where inventory, combat, UI and audio systems can be modified independently."
  },
  {
    id: "p4",
    short: "P4",
    title: "PHASE 4 — Unity Engine Mastery",
    sections: [
      {
        num: "10",
        title: "10. Unity Core Architecture",
        items: [
          "GameObjects", "Components", "MonoBehaviour", "Unity Execution Order",
          "Awake, Start and OnEnable", "Update, FixedUpdate and LateUpdate", "Unity Player Loop",
          "Coroutines", "Unity Events", "ScriptableObjects", "Prefabs", "Prefab Variants",
          "Nested Prefabs", "Unity Serialization", "Scene Management", "Additive Scene Loading",
          "Asynchronous Scene Loading", "Persistent GameObjects", "Assembly Definitions",
          "Package Manager", "Unity Input System", "Unity Build Pipeline",
          "Mono and IL2CPP", "Managed Code Stripping", "Domain Reloading"
        ]
      },
      {
        num: "11",
        title: "11. Gameplay Systems Architecture",
        items: [
          "Game State Management", "Player Controller Architecture", "Character Controller",
          "Camera Architecture", "Cinemachine", "Health System", "Damage System",
          "Combat System", "Inventory System", "Equipment System", "Weapon System",
          "Ability System", "Quest System", "Dialogue System", "Interaction System",
          "Achievement System", "Checkpoint System", "Save and Load System",
          "Game Settings System", "Difficulty Management", "Progression System",
          "Economy System", "Spawn Management", "Tutorial System",
          "Localization System", "Accessibility Systems"
        ]
      }
    ],
    project: "Build a complete small third-person or first-person game with modular gameplay systems."
  },
  {
    id: "p5",
    short: "P5",
    title: "PHASE 5 — Performance Profiling and Debugging",
    note: "Highest-priority technical learning area based on your current assessment. Start practising it alongside the earlier phases.",
    sections: [
      {
        num: "12",
        title: "12. Performance Fundamentals",
        items: [
          "CPU Architecture Fundamentals", "GPU Architecture Fundamentals", "CPU vs GPU Bottlenecks",
          "Main Thread", "Render Thread", "Worker Threads", "Frame Rate", "Frame Time",
          "Frame Pacing", "Frame Spikes", "Performance Budgets", "V-Sync",
          "Refresh Rate", "Input Latency", "Thermal Throttling", "CPU and GPU Synchronisation"
        ]
      },
      {
        num: "13",
        title: "13. Profiling Tools",
        items: [
          "Unity Profiler", "CPU Usage Profiler", "GPU Usage Profiler", "Rendering Profiler",
          "Physics Profiler", "Audio Profiler", "UI Profiler", "Unity Frame Debugger",
          "Unity Memory Profiler", "Profile Analyzer", "Profiler Markers", "Deep Profiling",
          "GPU Frame Capture", "RenderDoc", "NVIDIA Nsight Graphics", "Microsoft PIX",
          "Apple Metal Debugger", "Android GPU Inspector", "Performance Regression Testing",
          "Profiling on Real Devices"
        ]
      }
    ],
    frameTargets: [
      ["30 FPS", "33.33 ms"],
      ["60 FPS", "16.67 ms"],
      ["90 FPS", "11.11 ms"],
      ["120 FPS", "8.33 ms"],
      ["144 FPS", "6.94 ms"]
    ],
    project: "Profile a complex Unity scene and document the performance before and after optimisation."
  },
  {
    id: "p6",
    short: "P6",
    title: "PHASE 6 — Advanced Game Optimisation",
    sections: [
      {
        num: "14",
        title: "14. Geometry and Mesh Optimisation",
        items: [
          "Polygon Budgeting", "Triangle Budgeting", "Vertex Count Optimisation", "Mesh Decimation",
          "Mesh Simplification", "Mesh Combining", "Level of Detail (LOD)", "Hierarchical LOD (HLOD)",
          "Automatic LOD Generation", "LOD Crossfading", "Impostor Rendering", "Billboards",
          "Mesh Compression", "Vertex Buffer Optimisation", "Index Buffer Optimisation",
          "Mesh Read/Write Settings", "Geometry Streaming", "Meshlets", "Hierarchy Optimisation"
        ]
      },
      {
        num: "15",
        title: "15. Rendering Optimisation",
        items: [
          "Draw Call Optimisation", "SetPass Call Optimisation", "Static Batching", "Dynamic Batching",
          "SRP Batcher", "GPU Instancing", "Indirect Rendering", "GPU-Driven Rendering",
          "Frustum Culling", "Occlusion Culling", "Backface Culling", "Distance Culling",
          "Layer-Based Culling", "GPU Occlusion Culling", "Overdraw Optimisation", "Fill Rate Optimisation",
          "Early-Z Testing", "Depth Prepass", "Material Optimisation", "Material Property Blocks",
          "Render State Changes", "Dynamic Resolution Scaling"
        ]
      },
      {
        num: "16",
        title: "16. Texture Optimisation",
        items: [
          "Bitmap Textures", "Texture Atlasing", "Texture Packing", "Channel Packing",
          "ORM and RMA Maps", "Mipmapping", "Mipmap Streaming", "Texture Streaming",
          "Texture Arrays", "Virtual Texturing", "Texel Density", "Power-of-Two Textures",
          "Texture Compression", "ASTC Compression", "ETC2 Compression", "BCn Compression",
          "Texture Memory Budgeting", "Anisotropic Filtering", "Bilinear Filtering", "Trilinear Filtering",
          "Normal Map Optimisation", "Texture Import Settings", "sRGB and Linear Textures",
          "Platform-Specific Texture Settings"
        ]
      },
      {
        num: "17",
        title: "17. Runtime Optimisation",
        items: [
          "Object Pooling", "Component Caching", "Reference Caching", "Update Loop Optimisation",
          "Centralised Update Management", "Event-Driven Updates", "Time Slicing", "Lazy Loading",
          "Asynchronous Processing", "Allocation-Free Programming", "Runtime Asset Unloading",
          "Background Processing", "Loading Screen Optimisation", "Build Size Optimisation"
        ]
      }
    ],
    project: "Create a large environment containing thousands of objects and benchmark different rendering and optimisation techniques."
  },
  {
    id: "p7",
    short: "P7",
    title: "PHASE 7 — Computer Graphics and Rendering Architecture",
    sections: [
      {
        num: "18",
        title: "18. Graphics Fundamentals",
        items: [
          "Graphics Pipeline", "CPU-to-GPU Communication", "Vertex Processing", "Rasterisation",
          "Fragment Processing", "Clipping", "Perspective Projection", "Orthographic Projection",
          "UV Coordinates", "Normal Vectors", "Tangents and Bitangents", "Colour Spaces",
          "Linear and Gamma Rendering", "HDR Rendering", "Alpha Blending", "Alpha Clipping",
          "Depth Testing", "Depth Buffer", "Stencil Buffer", "Framebuffers",
          "Render Targets", "Render Textures"
        ]
      },
      {
        num: "19",
        title: "19. Rendering Pipelines",
        items: [
          "Built-in Render Pipeline", "Universal Render Pipeline (URP)", "High Definition Render Pipeline (HDRP)",
          "Scriptable Render Pipeline (SRP)", "Forward Rendering", "Deferred Rendering",
          "Forward+ Rendering", "Clustered Rendering", "Tile-Based Rendering", "G-Buffer",
          "Render Passes", "Renderer Features", "Command Buffers", "Render Graph",
          "Custom Render Pipeline", "Asynchronous Compute", "GPU Resource Management"
        ]
      },
      {
        num: "20",
        title: "20. Graphics APIs",
        items: [
          "DirectX 11", "DirectX 12", "Vulkan", "Metal", "OpenGL Fundamentals",
          "WebGL", "WebGPU Fundamentals", "Graphics API Abstraction",
          "GPU Command Submission", "GPU Synchronisation", "Resource Barriers"
        ]
      }
    ],
    project: "Create a custom URP renderer feature and a small custom rendering pipeline."
  },
  {
    id: "p8",
    short: "P8",
    title: "PHASE 8 — Shader Development",
    sections: [
      {
        num: "21",
        title: "21. Shader Fundamentals",
        items: [
          "Unity Shader Graph", "ShaderLab", "HLSL", "GLSL Fundamentals",
          "Vertex Shaders", "Fragment Shaders", "Compute Shaders", "Geometry Shaders",
          "Tessellation Shaders", "Shader Properties", "Shader Keywords", "Shader Passes",
          "Shader Compilation", "Shader Variants", "Shader Variant Stripping",
          "Shader Precision", "Shader Branching", "Shader Complexity Analysis", "Shader Performance Optimisation"
        ]
      },
      {
        num: "22",
        title: "22. Advanced Materials and Shaders",
        items: [
          "Physically Based Rendering (PBR)", "Metallic and Roughness Workflow", "Specular Workflow",
          "Fresnel Effect", "Normal Mapping", "Parallax Mapping", "Parallax Occlusion Mapping",
          "Triplanar Mapping", "World Space Mapping", "World Position Offset", "Vertex Displacement",
          "Vertex Animation Textures", "Signed Distance Fields", "Subsurface Scattering",
          "Refraction", "Reflection", "Water Shaders", "Caustics", "Dissolve Shaders",
          "Toon Shaders", "Wind and Foliage Shaders", "Procedural Noise", "Ray Marching", "GPU-Based Simulation"
        ]
      }
    ],
    project: "Create an optimised water shader, vegetation shader, glass shader and custom dissolve effect."
  },
  {
    id: "p9",
    short: "P9",
    title: "PHASE 9 — Lighting, Shadows and Post-Processing",
    sections: [
      {
        num: "23",
        title: "23. Lighting Architecture",
        items: [
          "Real-Time Lighting", "Baked Lighting", "Mixed Lighting", "Global Illumination",
          "Direct and Indirect Lighting", "Lightmapping", "Lightmap UV Generation", "Lightmap Resolution",
          "Lightmap Compression", "Light Probes", "Adaptive Probe Volumes", "Reflection Probes",
          "Light Culling Masks", "Additional Light Limits", "Light Cookies", "Emissive Materials",
          "Volumetric Lighting", "Day and Night Systems"
        ]
      },
      {
        num: "24",
        title: "24. Shadow Optimisation",
        items: [
          "Shadow Mapping", "Cascaded Shadow Maps", "Shadow Distance", "Shadow Resolution",
          "Shadow Atlas Optimisation", "Shadow Bias", "Contact Shadows", "Soft Shadows",
          "Baked Shadows", "Screen Space Shadows", "Shadow Caster Optimisation"
        ]
      },
      {
        num: "25",
        title: "25. Post-Processing",
        items: [
          "Bloom", "Colour Grading", "Tone Mapping", "Exposure", "Depth of Field",
          "Motion Blur", "Ambient Occlusion", "SSAO", "Screen Space Reflections",
          "Anti-Aliasing", "FXAA", "MSAA", "TAA", "Temporal Ghosting",
          "DLSS", "FSR", "XeSS", "Ray Tracing Fundamentals", "Post-Processing Optimisation"
        ]
      }
    ],
    project: "Build a cinematic environment with multiple graphics-quality settings and measure the lighting cost."
  },
  {
    id: "p10",
    short: "P10",
    title: "PHASE 10 — Memory Management and Asset Streaming",
    sections: [
      {
        num: "26",
        title: "26. Memory Architecture",
        items: [
          "RAM Management", "VRAM Management", "Stack and Heap Memory", "Managed Memory",
          "Native Memory", "Memory Allocation", "Memory Deallocation", "Memory Fragmentation",
          "Memory Leaks", "Garbage Collection", "Incremental Garbage Collection", "Allocation-Free Code",
          "Memory Pools", "Cache Locality", "CPU Cache", "Memory Alignment",
          "Memory Bandwidth", "Memory Budgeting", "Memory Snapshot Analysis", "Resource Lifetime Management"
        ]
      },
      {
        num: "27",
        title: "27. Asset Management",
        items: [
          "Unity Addressables", "Asset Bundles", "Asset Dependencies", "Asset Streaming",
          "Model Streaming", "Texture Streaming", "Scene Streaming", "Asynchronous Asset Loading",
          "Asset Unloading", "Reference Counting", "Asset Caching", "Asset Compression",
          "Remote Content Delivery", "Downloadable Content (DLC)", "Content Catalogues",
          "Patch Management", "Incremental Content Updates", "Content Delivery Networks (CDN)"
        ]
      }
    ],
    project: "Create a game that dynamically loads and unloads environments without continuously increasing memory usage."
  },
  {
    id: "p11",
    short: "P11",
    title: "PHASE 11 — Multithreading and Data-Oriented Programming",
    sections: [
      {
        num: "28",
        title: "28. Parallel Programming",
        items: [
          "CPU Cores and Threads", "Concurrency", "Parallelism", "Thread Pools",
          "Worker Threads", "Task Scheduling", "Race Conditions", "Deadlocks",
          "Atomic Operations", "Synchronisation", "Locks", "Job Dependencies",
          "Thread-Safe Collections", "SIMD", "Vectorisation", "False Sharing", "Work Distribution"
        ]
      },
      {
        num: "29",
        title: "29. Unity DOTS",
        items: [
          "Data-Oriented Technology Stack", "Entity Component System", "Entities", "Components",
          "Systems", "Archetypes", "Chunks", "Entity Queries", "Entity Command Buffers",
          "Unity Job System", "Burst Compiler", "NativeArray", "NativeList",
          "Native Collections", "Job Scheduling", "Parallel Jobs", "Entity Baking",
          "SubScenes", "Hybrid GameObject and ECS Workflows"
        ]
      }
    ],
    project: "Create a crowd simulation with thousands of agents and compare GameObjects against Jobs, Burst and ECS."
  },
  {
    id: "p12",
    short: "P12",
    title: "PHASE 12 — Physics and Simulation",
    sections: [
      {
        num: "30",
        title: "30. Physics Programming",
        items: [
          "Newtonian Physics", "Velocity and Acceleration", "Forces and Impulses", "Gravity",
          "Momentum", "Torque", "Friction", "Rigidbody", "Kinematic Bodies",
          "Collision Detection", "Continuous Collision Detection", "Collision Response",
          "Raycasting", "Sphere Casting", "Box Casting", "Physics Materials",
          "Joints", "Inverse Dynamics Fundamentals", "Ragdoll Systems"
        ]
      },
      {
        num: "31",
        title: "31. Physics Optimisation",
        items: [
          "Collider Optimisation", "Primitive Colliders", "Mesh Colliders", "Convex Colliders",
          "Physics Layer Collision Matrix", "Fixed Timestep Optimisation", "Physics Substepping",
          "Rigidbody Sleeping", "Broad Phase Collision Detection", "Narrow Phase Collision Detection",
          "Spatial Partitioning", "Bounding Volume Hierarchy", "Non-Allocating Physics Queries", "Physics Profiling"
        ]
      }
    ],
    project: "Build a physics-based destruction system or vehicle controller and optimise its simulation cost."
  },
  {
    id: "p13",
    short: "P13",
    title: "PHASE 13 — Artificial Intelligence for Games",
    sections: [
      {
        num: "32",
        title: "32. Game AI",
        items: [
          "Finite State Machines", "Hierarchical State Machines", "Behaviour Trees", "Utility AI",
          "Goal-Oriented Action Planning", "Blackboard Architecture", "Decision Trees", "Rule-Based AI",
          "AI Perception Systems", "Vision and Hearing Systems", "Enemy Behaviour", "NPC Scheduling",
          "AI Difficulty Scaling", "Group Behaviour", "Steering Behaviours", "Flocking",
          "Crowd Simulation", "AI Level of Detail"
        ]
      },
      {
        num: "33",
        title: "33. Navigation",
        items: [
          "Unity NavMesh", "Navigation Agents", "Dynamic Obstacles", "Runtime Navigation Baking",
          "Grid-Based Navigation", "A* Pathfinding", "Flow Fields", "Hierarchical Pathfinding",
          "Local Avoidance", "Navigation Links", "Pathfinding Optimisation",
          "Machine Learning Fundamentals", "Reinforcement Learning Fundamentals"
        ]
      }
    ],
    project: "Create intelligent NPCs with patrol, detection, combat, investigation and group coordination systems."
  },
  {
    id: "p14",
    short: "P14",
    title: "PHASE 14 — Animation, VFX, Audio and UI",
    sections: [
      {
        num: "34",
        title: "34. Animation Architecture",
        items: [
          "Skeletal Animation", "Rigging Fundamentals", "Animator Controllers", "Animation State Machines",
          "Blend Trees", "Animation Layers", "Avatar Masks", "Root Motion",
          "Inverse Kinematics", "Forward Kinematics", "Procedural Animation", "Animation Retargeting",
          "Blend Shapes", "GPU Skinning", "Animation Compression", "Bone Count Optimisation",
          "Animator Culling", "Animation LOD", "Animation Baking", "Animation Rigging",
          "Unity Playables", "Timeline"
        ]
      },
      {
        num: "35",
        title: "35. Visual Effects",
        items: [
          "Unity Particle System", "VFX Graph", "CPU vs GPU Particles", "Particle Pooling",
          "Particle Overdraw", "Particle LOD", "Flipbook Animation", "Trail Rendering",
          "Decals", "Fluid Simulation", "Cloth Simulation", "Hair Simulation",
          "Vector Fields", "GPU Simulation", "VFX Performance Optimisation"
        ]
      },
      {
        num: "36",
        title: "36. Audio Architecture",
        items: [
          "Audio Sources", "Audio Listeners", "Audio Mixers", "Audio Groups",
          "Audio Compression", "Audio Streaming", "Audio Memory Management", "Audio Voice Management",
          "Audio Pooling", "Spatial Audio", "Audio Occlusion", "Reverb",
          "Dynamic Music Systems", "Audio Profiling", "FMOD Fundamentals", "Wwise Fundamentals"
        ]
      },
      {
        num: "37",
        title: "37. UI Architecture",
        items: [
          "Unity UGUI", "UI Toolkit", "Canvas Optimisation", "Canvas Rebuilds",
          "UI Batching", "UI Overdraw", "Layout Group Optimisation", "Sprite Atlases",
          "TextMesh Pro", "UI Navigation", "UI State Management", "Responsive UI",
          "UI Virtualisation", "UI Object Pooling", "Accessibility", "Localization"
        ]
      }
    ],
    project: "Create a complete game interface with optimised animation, particles, spatial audio and responsive menus."
  },
  {
    id: "p15",
    short: "P15",
    title: "PHASE 15 — Open-World Game Architecture",
    sections: [
      {
        num: "38",
        title: "38. Large-Scale Environment Systems",
        items: [
          "Open-World Architecture", "World Chunking", "World Partitioning", "Additive Scene Streaming",
          "Seamless World Loading", "Terrain Streaming", "Terrain LOD", "Terrain Optimisation",
          "Vegetation Instancing", "Foliage Culling", "Procedural Terrain Generation", "Procedural Content Generation",
          "Biome Generation", "Procedural Road Generation", "Spatial Partitioning", "Quadtrees",
          "Octrees", "Floating Origin", "World Origin Rebasing", "Large-World Coordinates",
          "Persistent World State", "Dynamic Weather Systems", "Dynamic Population Systems",
          "Background Resource Loading", "World Simulation LOD"
        ]
      }
    ],
    project: "Build a seamless open-world prototype with dynamic terrain loading, vegetation, NPCs and persistent world data."
  },
  {
    id: "p16",
    short: "P16",
    title: "PHASE 16 — Multiplayer and Networking",
    sections: [
      {
        num: "39",
        title: "39. Networking Fundamentals",
        items: [
          "IP Addressing", "Ports", "TCP", "UDP", "HTTP and HTTPS", "WebSockets",
          "Latency", "Ping", "Jitter", "Packet Loss", "Bandwidth",
          "Network Tick Rate", "Data Serialization", "Network Compression"
        ]
      },
      {
        num: "40",
        title: "40. Multiplayer Architecture",
        items: [
          "Client-Server Architecture", "Peer-to-Peer Architecture", "Listen Servers", "Dedicated Servers",
          "Server Authority", "Network Ownership", "Remote Procedure Calls", "State Synchronisation",
          "Network Replication", "Client-Side Prediction", "Server Reconciliation", "Snapshot Interpolation",
          "Extrapolation", "Lag Compensation", "Rollback Networking", "Deterministic Lockstep",
          "Interest Management", "Network Object Pooling", "Network Bandwidth Optimisation",
          "Matchmaking", "Lobby Systems", "Reconnection Systems", "Unity Netcode for GameObjects",
          "Netcode for Entities", "Multiplayer Performance Testing"
        ]
      }
    ],
    project: "Create a multiplayer game with movement synchronisation, matchmaking, server validation and reconnection."
  },
  {
    id: "p17",
    short: "P17",
    title: "PHASE 17 — Backend and Cloud Architecture",
    sections: [
      {
        num: "41",
        title: "41. Database Management",
        items: [
          "SQL", "PostgreSQL", "NoSQL Fundamentals", "Database Schema Design",
          "Relationships", "Indexing", "Database Transactions", "Query Optimisation",
          "Database Migration", "Data Consistency", "Backup and Recovery", "Caching", "Redis Fundamentals"
        ]
      },
      {
        num: "42",
        title: "42. Backend Development",
        items: [
          "REST APIs", "ASP.NET Core", "JSON Serialization", "Authentication",
          "Authorisation", "Player Account Management", "Cloud Save", "Inventory Persistence",
          "Leaderboards", "Achievement Services", "Game Economy Services", "Purchase Validation",
          "API Rate Limiting", "Error Handling", "Server Logging"
        ]
      },
      {
        num: "43",
        title: "43. Cloud and Distributed Systems",
        items: [
          "Cloud Computing Fundamentals", "AWS, Azure or Google Cloud", "Linux Fundamentals", "Docker",
          "Kubernetes Fundamentals", "Virtual Machines", "Load Balancing", "Horizontal Scaling",
          "Vertical Scaling", "Auto Scaling", "Microservices", "Distributed Systems",
          "Message Queues", "Eventual Consistency", "Fault Tolerance", "Failover",
          "Content Delivery Networks", "Monitoring and Observability", "Infrastructure Cost Optimisation", "Disaster Recovery"
        ]
      }
    ],
    project: "Build an online game backend with accounts, inventory, cloud saves and leaderboards."
  },
  {
    id: "p18",
    short: "P18",
    title: "PHASE 18 — Game Security and Live Operations",
    sections: [
      {
        num: "44",
        title: "44. Game Security",
        items: [
          "Secure Coding Principles", "Server-Side Validation", "Authentication Architecture",
          "Session Management", "Secure API Integration", "Player Data Protection", "Secure Save Systems",
          "Permission Management", "Secrets Management", "Anti-Cheat Architecture",
          "Transaction Validation", "Abuse Prevention", "Security Logging", "Dependency Security", "Privacy-by-Design"
        ]
      },
      {
        num: "45",
        title: "45. Live Operations",
        items: [
          "Game Analytics", "Player Telemetry", "Crash Reporting", "Remote Configuration",
          "Feature Flags", "A/B Testing", "Live Events", "Content Updates",
          "Patch Management", "Version Compatibility", "Server Maintenance", "Service Monitoring",
          "Incident Management", "Rollback Strategies", "Player Retention Metrics"
        ]
      }
    ],
    project: "Create a live game update system with remote configuration, analytics and content version management."
  },
  {
    id: "p19",
    short: "P19",
    title: "PHASE 19 — Technical Art and Tool Development",
    note: "This phase connects directly with your existing technical artist skills.",
    sections: [
      {
        num: "46",
        title: "46. Unity Editor Development",
        items: [
          "Advanced Editor Scripting", "Custom Inspectors", "Editor Windows", "Property Drawers",
          "Scene View Tools", "Gizmos and Handles", "Menu Items", "Asset Database",
          "Asset Postprocessors", "ScriptableObject Tools", "Custom Importers", "Batch Asset Processing",
          "Automated Asset Validation", "Automatic LOD Generation", "Automatic Collider Generation",
          "Material Conversion Tools", "Texture Optimisation Tools", "Performance Analysis Tools", "Custom Unity Packages"
        ]
      },
      {
        num: "47",
        title: "47. Art Production Pipeline",
        items: [
          "Blender", "Maya Fundamentals", "Substance 3D Painter", "Substance 3D Designer",
          "Houdini Fundamentals", "Python Scripting", "Blender Python API", "Procedural Asset Generation",
          "Houdini Digital Assets", "FBX Pipeline", "glTF Pipeline", "USD Pipeline",
          "Asset Naming Conventions", "Folder Structure Standards", "Automated Export Systems",
          "Asset Dependency Management", "Technical Art Documentation"
        ]
      }
    ],
    project: "Develop a Unity Editor extension that automatically detects unnecessary materials, oversized textures, missing LODs and expensive meshes."
  },
  {
    id: "p20",
    short: "P20",
    title: "PHASE 20 — Game Engine Engineering",
    sections: [
      {
        num: "48",
        title: "48. C++ Programming",
        items: [
          "C++ Fundamentals", "Pointers", "References", "Memory Management",
          "Smart Pointers", "RAII", "Templates", "Standard Template Library",
          "Move Semantics", "Virtual Functions", "Data Alignment", "Memory Allocators",
          "Multithreading", "Native Libraries", "C# and C++ Interoperability", "Unity Native Plugins"
        ]
      },
      {
        num: "49",
        title: "49. Custom Game Engine Architecture",
        items: [
          "Engine Core", "Game Loop Architecture", "Entity Management", "Component Management",
          "Resource Manager", "Memory Manager", "Rendering Engine", "Physics Engine Integration",
          "Animation Engine", "Audio Engine", "Input System", "Scene Graph",
          "Scripting Engine", "Asset Import Pipeline", "Logging System", "Job Scheduler",
          "Platform Abstraction Layer", "Engine Profiling Tools", "Engine Plugin Architecture"
        ]
      }
    ],
    project: "Build a small C++ game engine with a basic renderer, entity system, resource manager and scene loading."
  },
  {
    id: "p21",
    short: "P21",
    title: "PHASE 21 — DevOps, Testing and Production",
    sections: [
      {
        num: "50",
        title: "50. Version Control",
        items: [
          "Git", "GitHub", "Git LFS", "Perforce", "Unity Version Control",
          "Branching Strategies", "Pull Requests", "Merge Conflicts", "Code Reviews",
          "Binary Asset Management", "Release Branches", "Version Numbering"
        ]
      },
      {
        num: "51",
        title: "51. Testing and Quality Assurance",
        items: [
          "Unit Testing", "Integration Testing", "Unity Test Framework", "Edit Mode Testing",
          "Play Mode Testing", "Automated Gameplay Testing", "Regression Testing", "Performance Testing",
          "Memory Leak Testing", "Multiplayer Load Testing", "Stress Testing", "Soak Testing",
          "Device Compatibility Testing", "Static Code Analysis", "Bug Tracking"
        ]
      },
      {
        num: "52",
        title: "52. CI/CD and Deployment",
        items: [
          "Continuous Integration", "Continuous Delivery", "GitHub Actions", "Automated Unity Builds",
          "Build Automation", "Build Configuration", "Build Caching", "Build Size Reduction",
          "Automated Testing Pipelines", "Windows Deployment", "macOS Deployment", "Android Deployment",
          "iOS Deployment", "Web Deployment", "Console Development Fundamentals",
          "Cross-Platform Architecture", "Release Management"
        ]
      }
    ],
    project: "Create an automated pipeline that builds your Unity game, runs tests and produces downloadable releases."
  },
  {
    id: "p22",
    short: "P22",
    title: "PHASE 22 — Principal Architect and Technical Leadership",
    sections: [
      {
        num: "53",
        title: "53. Advanced System Design",
        items: [
          "Functional Requirements", "Non-Functional Requirements", "High-Level Design (HLD)", "Low-Level Design (LLD)",
          "System Design", "Subsystem Design", "API Contracts", "Dependency Diagrams",
          "UML Diagrams", "Sequence Diagrams", "Data Flow Diagrams", "C4 Architecture Model",
          "Architecture Decision Records", "Technical Design Documents", "Proof of Concept", "Technical Feasibility Analysis",
          "Scalability Planning", "Reliability Engineering", "Capacity Planning", "Failure Mode Analysis", "Architecture Reviews"
        ]
      },
      {
        num: "54",
        title: "54. Technical Decision-Making",
        items: [
          "Engine Selection", "Rendering Pipeline Selection", "Programming Language Selection", "Technology Evaluation",
          "Build vs Buy Decisions", "Performance Budget Definition", "Memory Budget Definition", "Network Budget Definition",
          "Hardware Requirements", "Development Cost Estimation", "Infrastructure Cost Estimation", "Risk Assessment",
          "Technical Debt Management", "Legacy System Migration", "Long-Term Maintenance Planning",
          "Technology Roadmap Planning", "Third-Party Dependency Evaluation"
        ]
      },
      {
        num: "55",
        title: "55. Technical Leadership",
        items: [
          "Team Leadership", "Technical Mentoring", "Code Review Leadership", "Architecture Governance",
          "Engineering Standards", "Technical Documentation", "Cross-Team Communication", "Collaboration with Artists and Designers",
          "Collaboration with Producers", "Task Estimation", "Project Planning", "Agile and Scrum",
          "Resource Management", "Conflict Resolution", "Technical Presentations", "Stakeholder Communication",
          "Recruitment and Technical Interviews", "Incident Management", "Postmortem Analysis", "Long-Term Technical Strategy"
        ]
      }
    ],
    project: "Act as the technical architect for a team-based game project, design the architecture, establish performance budgets, review implementation and deliver a playable release."
  }
];

