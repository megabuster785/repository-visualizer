import { Router, type IRouter } from "express";
import healthRouter from "./health";
import analyzeRouter from "./analyze";
import explainRouter from "./explain";
import readmeRouter from "./readme";

const router: IRouter = Router();

router.use(healthRouter);
router.use(analyzeRouter);
router.use(explainRouter);
router.use("/generate-readme", readmeRouter);

export default router;